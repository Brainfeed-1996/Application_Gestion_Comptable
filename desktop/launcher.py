#!/usr/bin/env python3
"""
Launcher pour Application Comptable - Exécutable Windows autonome.

Ce script :
1. Trouve un port libre (8000-8137)
2. Configure l'environnement (DB SQLite dans %APPDATA%, AUTH_DISABLED, CORS ouvert)
3. Démarre le backend FastAPI embarqué (uvicorn dans un thread)
4. Démarre le frontend Next.js standalone embarqué (node.exe) sur un port interne
5. Proxy same-origin : pages/assets vers Next.js, /api/v1 et /health vers FastAPI
6. Ouvre le navigateur sur l'application
7. Gère l'arrêt propre (Ctrl+C / fermeture fenêtre)
"""

import argparse
import atexit
import logging
import os
import shutil
import signal
import socket
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
import webbrowser
from pathlib import Path
from typing import Optional

import httpx
import uvicorn
from uvicorn.config import Config
from uvicorn.server import Server


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("launcher")

APP_VERSION = "2.2.1"


def setup_file_logging() -> Path:
    """Double les logs console dans %APPDATA%/Application_Comptable/launcher.log."""
    log_path = get_appdata_dir() / "launcher.log"
    handler = logging.FileHandler(log_path, mode="a", encoding="utf-8")
    handler.setFormatter(
        logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s", datefmt="%H:%M:%S")
    )
    logger.addHandler(handler)
    return log_path


def _fail(message: str, pause: bool = False) -> None:
    """Échec de démarrage : log explicite, pause console si interactif, sortie 1."""
    logger.error(message)
    try:
        log_hint = get_appdata_dir() / "launcher.log"
        logger.error(f"Détails dans le journal : {log_hint}")
    except Exception:
        pass
    if pause and sys.stdin is not None and sys.stdin.isatty():
        try:
            input("\nAppuyez sur Entrée pour fermer cette fenêtre...")
        except (EOFError, KeyboardInterrupt):
            pass
    sys.exit(1)


_instance_lock_handle = None


def acquire_single_instance_lock() -> bool:
    """Verrou mono-instance sur la base SQLite (libéré à la mort du process).

    Sans ce verrou, un second double-clic démarrait un second serveur
    sur la même base : cascade « database is locked » dans la console.
    """
    global _instance_lock_handle
    lock_path = get_appdata_dir() / "application.lock"
    handle = open(lock_path, "a+", encoding="utf-8")
    # "a+" positionne en EOF : sans seek(0), locking(..., 1) verrouillerait
    # l'octet EOF (disjoint de l'octet 0 de la 1re instance) -> faux succes,
    # truncate() detruit le PID concurrent, flush en PermissionError.
    handle.seek(0)
    if os.name == "nt":
        import msvcrt

        try:
            msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
        except OSError:
            try:
                handle.seek(0)
                other_pid = handle.read().strip()
            except OSError:
                other_pid = "?"
            if other_pid:
                logger.error(f"Instance déjà lancée (PID {other_pid})")
            handle.close()
            return False
    try:
        handle.seek(0)
        handle.truncate()
        handle.write(str(os.getpid()))
        handle.flush()
    except OSError:
        handle.close()
        return False
    _instance_lock_handle = handle
    return True


def find_free_port(start: int = 8000, end: int = 8137) -> int:
    """Trouve un port TCP libre dans la plage donnée."""
    for port in range(start, end + 1):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(0.1)
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    raise RuntimeError(f"Aucun port libre dans la plage {start}-{end}")


def _bind_listen(port: int) -> socket.socket:
    """Bind + listen immédiats : le socket réservé est gardé ouvert,
    le port ne peut donc pas être pris entre le choix et le démarrage
    du backend (supprime la course TOCTOU)."""
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        s.bind(("127.0.0.1", port))
        s.listen(128)
    except OSError:
        s.close()
        raise
    return s


def find_free_port_reserved(start: int = 8000, end: int = 8137):
    """Premier port libre de la plage, retourné AVEC son socket en écoute.
    L'appelant doit le passer à uvicorn (Server.run(sockets=[...])) et le
    laisser ouvert jusqu'au démarrage du serveur."""
    for port in range(start, end + 1):
        try:
            return _bind_listen(port), port
        except OSError:
            continue
    raise RuntimeError(f"Aucun port libre dans la plage {start}-{end}")


def get_appdata_dir() -> Path:
    """Retourne le dossier %APPDATA%/Application_Comptable."""
    appdata = os.environ.get("APPDATA") or os.path.expanduser("~")
    path = Path(appdata) / "Application_Comptable"
    path.mkdir(parents=True, exist_ok=True)
    return path


def get_resource_dir() -> Path:
    """
    Retourne le dossier des ressources embarquées.
    En mode PyInstaller (onefile) : sys._MEIPASS
    En mode développement : dossier parent de ce script / ..
    """
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)
    return Path(__file__).parent.parent


def setup_environment(port: int) -> dict:
    """Configure les variables d'environnement pour le backend embarqué."""
    appdata_dir = get_appdata_dir()
    db_path = appdata_dir / "comptable.db"

    env = {
        "DATABASE_URL": f"sqlite+aiosqlite:///{db_path.as_posix()}",
        "AUTH_DISABLED": "true",
        "ENVIRONMENT": "desktop",
        # Pas de CORS_* ici : le frontend est servi en same-origin par l'exe,
        # et pydantic-settings attend du JSON pour les champs liste.
        "SECRET_KEY": "desktop-secret-key-change-in-production",
        "JWT_SECRET_KEY": "desktop-jwt-secret-change-in-production",
        "JWT_ALGORITHM": "HS256",
        "ACCESS_TOKEN_EXPIRE_MINUTES": "30",
        "REFRESH_TOKEN_EXPIRE_DAYS": "7",
        "SMTP_HOST": "smtp.example.com",
        "SMTP_PORT": "587",
        "SMTP_USER": "",
        "SMTP_PASSWORD": "",
        "SMTP_FROM": "noreply@example.com",
        "GOOGLE_CLIENT_ID": "",
        "GOOGLE_CLIENT_SECRET": "",
        "MICROSOFT_CLIENT_ID": "",
        "MICROSOFT_CLIENT_SECRET": "",
        "REDIS_URL": "redis://localhost:6379/0",
        "PROJECT_NAME": "Comptable Desktop",
        "VERSION": APP_VERSION,
        "API_PREFIX": "/api/v1",
    }

    for key, value in env.items():
        os.environ.setdefault(key, value)

    logger.info(f"Base de données SQLite: {db_path}")
    logger.info(f"Mode authentification: désactivé (AUTH_DISABLED=true)")
    return env


def find_frontend_static(resource_dir: Path) -> Optional[Path]:
    """
    Trouve le dossier d'export statique du frontend.
    Ordre de priorité :
    1. frontend_out/ (copié par build_exe.ps1)
    2. ../frontend/out (export Next.js statique)
    3. ../frontend/.next/standalone (Next.js standalone)
    4. None (fallback: page HTML minimale intégrée)
    """
    candidates = [
        resource_dir / "frontend_out",
        resource_dir / "frontend" / "out",
        Path(__file__).parent.parent / "frontend" / "out",
    ]

    for candidate in candidates:
        if candidate.exists() and candidate.is_dir():
            index_html = candidate / "index.html"
            if index_html.exists():
                logger.info(f"Frontend statique trouvé: {candidate}")
                return candidate

    # Chemin normal de l'exe : pas d'export statique, le standalone
    # Next.js (lancé via node.exe) sert l'interface. La page minimale
    # intégrée n'est qu'un dernier recours si le standalone est absent.
    logger.info(
        "Pas d'export statique du frontend (normal pour l'exe) : "
        "le serveur standalone Next.js embarqué sera utilisé s'il est présent."
    )
    return None


def find_frontend_standalone(resource_dir: Path) -> Optional[Path]:
    """Trouve le serveur Next.js standalone (server.js) à lancer via Node."""
    candidates = []
    env_dir = os.environ.get("FRONTEND_STANDALONE_DIR")
    if env_dir:
        candidates.append(Path(env_dir))

    candidates.extend(
        [
            resource_dir / "frontend_standalone",
            resource_dir / "frontend_out",
            resource_dir / "frontend" / ".next" / "standalone",
            Path(__file__).parent.parent / "frontend" / ".next" / "standalone",
        ]
    )

    temp_dir = os.environ.get("TEMP")
    if temp_dir:
        candidates.append(Path(temp_dir) / "kilo" / "comptable" / "frontend-standalone")

    for candidate in candidates:
        if candidate.is_dir() and (candidate / "server.js").exists():
            logger.info(f"Frontend standalone trouvé: {candidate}")
            return candidate
    return None


def find_node_executable(resource_dir: Path) -> Optional[Path]:
    """Trouve node.exe : embarqué dans l'exe, sinon installation système."""
    candidates = []
    env_node = os.environ.get("NODE_EXE_PATH")
    if env_node:
        candidates.append(Path(env_node))

    candidates.extend(
        [
            resource_dir / "node.exe",
            resource_dir / "runtime" / "node.exe",
        ]
    )

    which_node = shutil.which("node")
    if which_node:
        candidates.append(Path(which_node))

    candidates.extend(
        [
            Path(r"C:\Program Files\nodejs\node.exe"),
            Path(r"C:\Program Files (x86)\nodejs\node.exe"),
        ]
    )

    for candidate in candidates:
        if candidate.is_file():
            logger.info(f"Node.js trouvé: {candidate}")
            return candidate
    return None


def allocate_frontend_port(excluded_port: int) -> int:
    """Réserve un port interne pour le serveur Next.js embarqué."""
    for port in range(3100, 3200):
        if port == excluded_port:
            continue
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(0.1)
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue

    for _ in range(10):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = int(s.getsockname()[1])
            if port != excluded_port:
                return port
    raise RuntimeError("Aucun port interne libre pour le frontend")


def create_minimal_html(port: int) -> str:
    """Génère une page HTML minimale avec liens vers dashboard et API docs."""
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Application Comptable - Desktop</title>
    <style>
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
               background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
               min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }}
        .container {{ background: white; border-radius: 16px; padding: 40px; max-width: 600px; width: 100%;
                       box-shadow: 0 20px 60px rgba(0,0,0,0.3); }}
        h1 {{ color: #1f2937; margin-bottom: 8px; font-size: 28px; }}
        .subtitle {{ color: #6b7280; margin-bottom: 32px; }}
        .card {{ background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; margin-bottom: 16px; }}
        .card h3 {{ color: #374151; margin-bottom: 12px; font-size: 16px; }}
        .btn {{ display: inline-block; background: #667eea; color: white; padding: 12px 24px; border-radius: 8px;
               text-decoration: none; font-weight: 600; transition: background 0.2s; border: none; cursor: pointer; }}
        .btn:hover {{ background: #5a67d8; }}
        .btn-secondary {{ background: #6b7280; }}
        .btn-secondary:hover {{ background: #4b5563; }}
        .status {{ display: flex; align-items: center; gap: 8px; color: #059669; font-weight: 500; margin-bottom: 24px; }}
        .dot {{ width: 10px; height: 10px; background: #059669; border-radius: 50%; animation: pulse 2s infinite; }}
        @keyframes pulse {{ 0%, 100% {{ opacity: 1; }} 50% {{ opacity: 0.5; }} }}
        .info {{ font-size: 13px; color: #9ca3af; margin-top: 24px; }}
    </style>
</head>
<body>
    <div class="container">
        <h1>Application Comptable</h1>
        <p class="subtitle">Version Desktop autonome - Backend FastAPI + Frontend Next.js embarqués</p>
        <div class="status"><span class="dot"></span> Backend démarré sur le port {port}</div>
        
        <div class="card">
            <h3>Interface utilisateur</h3>
            <p style="color:#6b7280;margin-bottom:16px;">Accédez au tableau de bord principal de l'application.</p>
            <a href="http://127.0.0.1:{port}/" class="btn">Ouvrir le Dashboard</a>
        </div>
        
        <div class="card">
            <h3>Documentation API</h3>
            <p style="color:#6b7280;margin-bottom:16px;">Explorez l'API REST via Swagger UI (OpenAPI).</p>
            <a href="http://127.0.0.1:{port}/docs" class="btn btn-secondary">Voir Swagger UI</a>
            <a href="http://127.0.0.1:{port}/redoc" class="btn btn-secondary" style="margin-left:8px;">Voir ReDoc</a>
        </div>
        
        <div class="card">
            <h3>Santé du service</h3>
            <p style="color:#6b7280;margin-bottom:16px;">Vérifiez l'état du backend et de la base de données.</p>
            <a href="http://127.0.0.1:{port}/health" class="btn btn-secondary">Health Check</a>
            <a href="http://127.0.0.1:{port}/api/v1/system/health/db" class="btn btn-secondary" style="margin-left:8px;">DB Health</a>
        </div>

        <p class="info">
            Données persistées dans <code>%APPDATA%\\Application_Comptable\\comptable.db</code><br>
            Mode accès direct (authentification désactivée) - Données démo créées au premier lancement.
        </p>
    </div>
</body>
</html>"""


class StaticFileMiddleware:
    """Middleware simple pour servir des fichiers statiques."""

    def __init__(self, app, static_dir: Path, index_html: str):
        self.app = app
        self.static_dir = static_dir
        self.index_html = index_html
        self.mime_types = {
            ".html": "text/html; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".js": "application/javascript; charset=utf-8",
            ".json": "application/json; charset=utf-8",
            ".png": "image/png",
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".gif": "image/gif",
            ".svg": "image/svg+xml",
            ".ico": "image/x-icon",
            ".woff": "font/woff",
            ".woff2": "font/woff2",
            ".ttf": "font/ttf",
            ".eot": "application/vnd.ms-fontobject",
        }

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        path = scope["path"]
        if path == "/" or path == "":
            # Priorité au vrai frontend statique s'il est embarqué
            if self.static_dir:
                real_index = self.static_dir / "index.html"
                if real_index.exists():
                    await self._send_html(send, real_index.read_text(encoding="utf-8"))
                    return
            await self._send_html(send, self.index_html)
            return

        if self.static_dir:
            file_path = self.static_dir / path.lstrip("/")
            if file_path.exists() and file_path.is_file():
                await self._send_file(send, file_path)
                return

            if path.endswith("/") or not file_path.suffix:
                index_path = self.static_dir / path.lstrip("/") / "index.html"
                if index_path.exists():
                    await self._send_html(send, index_path.read_text(encoding="utf-8"))
                    return

        await self.app(scope, receive, send)

    async def _send_html(self, send, html: str):
        await send(
            {
                "type": "http.response.start",
                "status": 200,
                "headers": [(b"content-type", b"text/html; charset=utf-8")],
            }
        )
        await send({"type": "http.response.body", "body": html.encode("utf-8")})

    async def _send_file(self, send, file_path: Path):
        ext = file_path.suffix.lower()
        content_type = self.mime_types.get(ext, "application/octet-stream")
        content = file_path.read_bytes()
        await send(
            {
                "type": "http.response.start",
                "status": 200,
                "headers": [(b"content-type", content_type.encode())],
            }
        )
        await send({"type": "http.response.body", "body": content})


class NodeFrontendProcess:
    """Processus Node.js servant le frontend Next.js standalone embarqué."""

    def __init__(self, standalone_dir: Path, node_exe: Path, port: int):
        self.standalone_dir = standalone_dir
        self.node_exe = node_exe
        self.port = port
        self.process: Optional[subprocess.Popen] = None

    def start(self) -> None:
        env = os.environ.copy()
        env.update(
            {
                "NODE_ENV": "production",
                "PORT": str(self.port),
                "HOSTNAME": "127.0.0.1",
                "NEXT_TELEMETRY_DISABLED": "1",
            }
        )
        server_js = self.standalone_dir / "server.js"
        logger.info(f"Démarrage du frontend Next.js sur le port interne {self.port}...")
        creation_flags = 0
        if os.name == "nt" and hasattr(subprocess, "CREATE_NO_WINDOW"):
            creation_flags = subprocess.CREATE_NO_WINDOW
        # stderr/stdout Node vers un fichier : sans cela, un échec du
        # frontend standalone est totalement invisible dans la console.
        self._log_path = get_appdata_dir() / "frontend-node.log"
        self._log_handle = open(self._log_path, "a", encoding="utf-8", errors="replace")
        self.process = subprocess.Popen(
            [str(self.node_exe), str(server_js)],
            cwd=str(self.standalone_dir),
            env=env,
            stdin=subprocess.DEVNULL,
            stdout=self._log_handle,
            stderr=subprocess.STDOUT,
            creationflags=creation_flags,
        )

    def wait_until_ready(self, timeout: float = 60.0) -> bool:
        url = f"http://127.0.0.1:{self.port}/"
        deadline = time.time() + timeout
        while time.time() < deadline:
            if self.process is not None and self.process.poll() is not None:
                logger.error(
                    f"Le serveur frontend s'est arrêté avec le code {self.process.returncode} "
                    f"(voir {getattr(self, '_log_path', 'frontend-node.log')})"
                )
                return False
            try:
                with urllib.request.urlopen(url, timeout=2) as resp:
                    if resp.status == 200:
                        logger.info("Frontend Next.js prêt")
                        return True
            except urllib.error.HTTPError:
                logger.info("Frontend Next.js prêt (réponse HTTP reçue)")
                return True
            except (urllib.error.URLError, TimeoutError, ConnectionError, OSError):
                time.sleep(0.3)
        logger.error("Timeout au démarrage du frontend Next.js")
        return False

    def stop(self) -> None:
        if self.process is None or self.process.poll() is not None:
            self._close_log()
            return
        logger.info("Arrêt du serveur frontend Next.js...")
        self.process.terminate()
        try:
            self.process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            self.process.kill()
            self.process.wait(timeout=5)
        self._close_log()

    def _close_log(self) -> None:
        handle = getattr(self, "_log_handle", None)
        if handle is not None:
            try:
                handle.close()
            except OSError:
                pass
            self._log_handle = None


class FrontendProxyMiddleware:
    """
    Proxy same-origin vers Next.js pour tout ce qui n'est pas l'API FastAPI.

    Le navigateur ne voit qu'un seul port : /api/v1, /health et /docs restent
    traités par FastAPI, les pages et assets Next.js sont relayés au serveur
    Node interne. Les appels API relatifs du frontend fonctionnent donc sur
    n'importe quel port public choisi au lancement.
    """

    _BACKEND_PREFIXES = ("/api/v1", "/docs", "/redoc")
    _BACKEND_EXACT = {"/health", "/openapi.json"}

    def __init__(self, app, frontend_port: int):
        self.app = app
        self.frontend_port = frontend_port

    @classmethod
    def _is_backend_path(cls, path: str) -> bool:
        if path in cls._BACKEND_EXACT:
            return True
        return any(path == prefix or path.startswith(prefix + "/") for prefix in cls._BACKEND_PREFIXES)

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or self._is_backend_path(scope["path"]):
            await self.app(scope, receive, send)
            return

        method = scope.get("method", "GET").upper()
        path = scope["path"] or "/"
        query = scope.get("query_string", b"").decode("ascii", errors="ignore")
        url = f"http://127.0.0.1:{self.frontend_port}{path}"
        if query:
            url = f"{url}?{query}"

        body = b""
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                break
            if message["type"] == "http.request":
                body += message.get("body", b"") or b""
                if not message.get("more_body", False):
                    break

        headers = []
        for name, value in scope.get("headers", []):
            lower_name = name.lower()
            if lower_name in (b"host", b"content-length", b"connection", b"accept-encoding"):
                continue
            headers.append((name.decode("latin-1"), value.decode("latin-1")))
        headers.append(("accept-encoding", "identity"))

        response_started = False
        try:
            async with httpx.AsyncClient(timeout=httpx.Timeout(120.0)) as client:
                async with client.stream(method, url, headers=headers, content=body) as response:
                    response_headers = []
                    for name, value in response.headers.multi_items():
                        if name.lower() in ("content-length", "transfer-encoding", "connection", "content-encoding"):
                            continue
                        response_headers.append((name.lower().encode("latin-1"), value.encode("latin-1")))
                    await send(
                        {
                            "type": "http.response.start",
                            "status": response.status_code,
                            "headers": response_headers,
                        }
                    )
                    response_started = True
                    # Chaque chunk sauf le dernier doit porter more_body=True :
                    # sans cela uvicorn prend le premier chunk pour la fin,
                    # les suivants lèvent « Unexpected ASGI message ...
                    # after response already completed » et la page est
                    # tronquée en plein navigateur (erreurs en cascade).
                    async for chunk in response.aiter_bytes():
                        if chunk:
                            await send(
                                {"type": "http.response.body", "body": chunk, "more_body": True}
                            )
                    await send({"type": "http.response.body", "body": b"", "more_body": False})
        except Exception as exc:
            logger.error(f"Erreur proxy frontend vers Next.js ({method} {path}): {exc}")
            if response_started:
                try:
                    await send({"type": "http.response.body", "body": b"", "more_body": False})
                except Exception:
                    pass
            else:
                error_body = b"Frontend temporairement indisponible"
                await send(
                    {
                        "type": "http.response.start",
                        "status": 502,
                        "headers": [
                            (b"content-type", b"text/plain; charset=utf-8"),
                            (b"content-length", str(len(error_body)).encode("ascii")),
                        ],
                    }
                )
                await send({"type": "http.response.body", "body": error_body})


def create_app(static_dir: Optional[Path], standalone_dir: Optional[Path], frontend_port: Optional[int], port: int):
    """Crée l'application FastAPI avec middleware statique et routes backend."""
    resource_dir = get_resource_dir()
    backend_dir = resource_dir / "backend"

    if str(backend_dir) not in sys.path:
        sys.path.insert(0, str(backend_dir))

    if str(resource_dir) not in sys.path:
        sys.path.insert(0, str(resource_dir))

    from app.main import app as fastapi_app

    index_html = create_minimal_html(port)

    if standalone_dir and frontend_port:
        return FrontendProxyMiddleware(fastapi_app, frontend_port)

    if static_dir:
        static_middleware = StaticFileMiddleware(fastapi_app, static_dir, index_html)
        return static_middleware

    async def minimal_app(scope, receive, send):
        if scope["type"] == "http" and scope["path"] in ("/", "", "/index.html"):
            await send(
                {
                    "type": "http.response.start",
                    "status": 200,
                    "headers": [(b"content-type", b"text/html; charset=utf-8")],
                }
            )
            await send({"type": "http.response.body", "body": index_html.encode("utf-8")})
        else:
            await fastapi_app(scope, receive, send)

    return minimal_app


class UvicornThread(threading.Thread):
    """Thread pour faire tourner uvicorn.Server."""

    def __init__(self, config: Config, sockets=None):
        super().__init__(daemon=True)
        self.config = config
        self.sockets = sockets
        self.server: Optional[Server] = None
        self.started = threading.Event()
        self.error: Optional[Exception] = None

    def run(self):
        try:
            self.server = Server(self.config)
            self.started.set()
            if self.sockets:
                try:
                    self.server.run(sockets=self.sockets)
                except TypeError:
                    # uvicorn sans paramètre sockets= : repli run() classique
                    self.server.run()
            else:
                self.server.run()
        except BaseException as e:
            # BaseException (pas seulement Exception) : uvicorn termine par
            # sys.exit(3) sur un port déjà pris — SystemExit doit être
            # capturé ici, sinon le thread meurt sans jamais poser error.
            self.error = e
            self.started.set()
            logger.error(f"Erreur serveur uvicorn: {e}")

    def stop(self):
        if self.server:
            self.server.should_exit = True


def wait_for_health(port: int, timeout: float = 90.0, thread=None) -> bool:
    """Attend que le endpoint /health réponde.

    90 s par défaut : l'extraction onefile + un antivirus temps réel
    peuvent largement dépasser les anciennes 30 s sur un double-clic.
    Si le thread serveur meurt, on abandonne immédiatement au lieu
    d'attendre tout le timeout sur un port où rien n'écoutera jamais.
    """
    import urllib.request
    import urllib.error

    url = f"http://127.0.0.1:{port}/health"
    start = time.time()
    while time.time() - start < timeout:
        if thread is not None and not thread.is_alive():
            logger.error(
                f"Thread serveur arrêté prématurément (erreur: {getattr(thread, 'error', None)})"
            )
            return False
        try:
            with urllib.request.urlopen(url, timeout=2) as resp:
                if resp.status == 200:
                    return True
        except (urllib.error.URLError, ConnectionError, TimeoutError):
            pass
        time.sleep(0.3)
    return False


def seed_demo_data():
    """Lance le seed des données démo si la DB est vide."""
    try:
        resource_dir = get_resource_dir()
        backend_dir = resource_dir / "backend"

        if str(backend_dir) not in sys.path:
            sys.path.insert(0, str(backend_dir))

        if str(resource_dir) not in sys.path:
            sys.path.insert(0, str(resource_dir))

        from seed_demo import seed_demo as seed_fn
        import asyncio

        logger.info("Vérification/initialisation des données démo...")
        asyncio.run(seed_fn())
        logger.info("Données démo prêtes")
    except Exception as e:
        logger.warning(f"Seed démo échoué (non bloquant): {e}")


def parse_args():
    parser = argparse.ArgumentParser(
        description="Application Comptable - Launcher Desktop",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Exemples:
  python launcher.py                # Démarrage normal avec ouverture navigateur
  python launcher.py --no-browser   # Démarrage sans ouvrir le navigateur
  python launcher.py --port 8080    # Force le port 8080 (échec si occupé)
        """,
    )
    parser.add_argument(
        "--no-browser", action="store_true", help="Ne pas ouvrir le navigateur automatiquement"
    )
    parser.add_argument(
        "--port", type=int, default=0, help="Port spécifique (0 = auto, défaut: 8000-8137)"
    )
    parser.add_argument(
        "--log-level",
        choices=["DEBUG", "INFO", "WARNING", "ERROR"],
        default="INFO",
        help="Niveau de log",
    )
    return parser.parse_args()


def main():
    args = parse_args()
    logger.setLevel(args.log_level)
    setup_file_logging()
    pause_on_fail = not args.no_browser

    if not acquire_single_instance_lock():
        _fail(
            "Application déjà en cours d'exécution : fermez la fenêtre précédente "
            "(ou la console de l'application) avant d'en relancer une instance.",
            pause=pause_on_fail,
        )

    # Port réservé dès maintenant : le socket reste ouvert et en écoute
    # jusqu'à son passage à uvicorn — aucun autre processus ne peut le
    # prendre pendant le démarrage (plus lent) du frontend Node.
    reserved_socket = None
    if args.port:
        port = args.port
        try:
            reserved_socket = _bind_listen(port)
        except OSError:
            _fail(f"Port {port} déjà utilisé sur cette machine.", pause=pause_on_fail)
    else:
        try:
            reserved_socket, port = find_free_port_reserved()
        except RuntimeError as exc:
            _fail(str(exc), pause=pause_on_fail)
    logger.info(f"Port sélectionné: {port} (réservé)")

    setup_environment(port)

    resource_dir = get_resource_dir()
    standalone_dir = find_frontend_standalone(resource_dir)
    static_dir = find_frontend_static(resource_dir)

    node_process = None
    frontend_port = None
    if standalone_dir:
        node_exe = find_node_executable(resource_dir)
        if node_exe:
            frontend_port = allocate_frontend_port(port)
            node_process = NodeFrontendProcess(standalone_dir, node_exe, frontend_port)
            try:
                node_process.start()
                # Nettoyage du Node enregistré dès son démarrage : les
                # _fail() ultérieurs (avant l'atexit principal) ne doivent
                # jamais laisser de Node orphelin sur 3100-3199.
                atexit.register(node_process.stop)
                if not node_process.wait_until_ready():
                    node_process.stop()
                    node_process = None
                    frontend_port = None
            except Exception as exc:
                logger.error(f"Démarrage du frontend Next.js échoué: {exc}")
                if node_process:
                    node_process.stop()
                node_process = None
                frontend_port = None
        else:
            logger.error("node.exe introuvable : le frontend standalone ne peut pas démarrer")

    app = create_app(static_dir, standalone_dir if frontend_port else None, frontend_port, port)

    config = Config(
        app=app,
        host="127.0.0.1",
        port=port,
        log_level=args.log_level.lower(),
        access_log=False,
    )

    server_thread = UvicornThread(
        config, sockets=[reserved_socket] if reserved_socket is not None else None
    )
    server_thread.start()

    if not server_thread.started.wait(timeout=30):
        _fail(
            "Timeout au démarrage du serveur (30 s) : extraction/antivirus trop lents "
            "ou base de données verrouillée. Réessayez, le journal contient le détail.",
            pause=pause_on_fail,
        )

    if server_thread.error or not server_thread.is_alive():
        _fail(
            f"Erreur serveur: {server_thread.error or 'thread arrêté prématurément'} "
            f"(port {port}). Consultez launcher.log dans le dossier de données "
            "de l'application, puis réessayez.",
            pause=pause_on_fail,
        )

    logger.info("Serveur démarré, attente health check...")
    if not wait_for_health(port, thread=server_thread):
        server_thread.stop()
        _fail(
            "Health check échoué après 90 s : le backend n'a pas répondu. "
            "Consultez launcher.log dans le dossier de données de l'application.",
            pause=pause_on_fail,
        )

    logger.info("Backend opérationnel")

    seed_demo_data()

    url = f"http://127.0.0.1:{port}/"
    logger.info(f"Application accessible: {url}")

    if not args.no_browser:
        logger.info("Ouverture du navigateur...")
        webbrowser.open(url)

    def shutdown():
        logger.info("Arrêt en cours...")
        if node_process:
            node_process.stop()
        server_thread.stop()
        server_thread.join(timeout=5)

    atexit.register(shutdown)

    def signal_handler(signum, frame):
        logger.info(f"Signal {signum} reçu")
        shutdown()
        sys.exit(0)

    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)

    try:
        while server_thread.is_alive():
            time.sleep(1)
    except KeyboardInterrupt:
        logger.info("Interruption clavier")
    finally:
        shutdown()


if __name__ == "__main__":
    main()