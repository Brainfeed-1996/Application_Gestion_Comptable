# Application_Comptable.spec - PyInstaller spec file
# Ce fichier est généré et maintenu par build_exe.ps1
# Pour le rebuild manuel: pyinstaller Application_Comptable.spec

import sys
import os
import shutil
from pathlib import Path

# Déterminer les chemins : SPECPATH fourni par PyInstaller est le dossier
# contenant le .spec (donc desktop/). Ne pas utiliser __file__ ici : il n'est
# pas défini dans le namespace d'exécution du spec avec PyInstaller 6.
spec_path = Path(SPECPATH)
SPEC_DIR = (spec_path.parent if spec_path.suffix == ".spec" else spec_path).absolute()
PROJECT_ROOT = SPEC_DIR.parent
BACKEND_DIR = PROJECT_ROOT / "backend"
FRONTEND_DIR = PROJECT_ROOT / "frontend"
DESKTOP_DIR = SPEC_DIR

# Ressources à embarquer
# Backend: tout le package app/
# Frontend: export statique (frontend_out) copié par build_exe.ps1

datas = []

# Backend app package (hors tests et bytecode : inutile dans l'exe,
# et un .pyc d'une autre version de Python y serait ignoré au mieux)
if (BACKEND_DIR / "app").exists():
    _backend_app = BACKEND_DIR / "app"
    for _src in sorted(_backend_app.rglob("*")):
        if not _src.is_file():
            continue
        _rel = _src.relative_to(_backend_app)
        if "tests" in _rel.parts or "__pycache__" in _rel.parts:
            continue
        if _src.suffix == ".pyc":
            continue
        datas.append((str(_src), str(Path("backend/app") / _rel.parent)))

# Script de seed démo (importé par launcher.py au premier lancement)
# Destination "backend" : le fichier doit atterrir dans _MEIPASS/backend/
# (un dest "backend/seed_demo.py" le plaçait dans un sous-dossier inutilisable).
if (BACKEND_DIR / "seed_demo.py").exists():
    datas.append((str(BACKEND_DIR / "seed_demo.py"), "backend"))

# Frontend Next.js standalone + runtime Node.js embarqués.
# FRONTEND_STANDALONE_DIR permet de pointer vers un build préparé sur un
# disque rapide (TEMP), hors du dossier projet.
standalone_candidates = []
env_frontend_dir = os.environ.get("FRONTEND_STANDALONE_DIR")
if env_frontend_dir:
    standalone_candidates.append(Path(env_frontend_dir))
standalone_candidates.extend(
    [
        DESKTOP_DIR / "frontend_standalone",
        DESKTOP_DIR / "frontend_out",
        FRONTEND_DIR / ".next" / "standalone",
    ]
)

frontend_standalone = None
for candidate in standalone_candidates:
    if (candidate / "server.js").exists():
        frontend_standalone = candidate
        break

if frontend_standalone is not None:
    datas.append((str(frontend_standalone), "frontend_standalone"))

    node_candidates = []
    env_node_exe = os.environ.get("NODE_EXE_PATH")
    if env_node_exe:
        node_candidates.append(Path(env_node_exe))
    which_node = shutil.which("node")
    if which_node:
        node_candidates.append(Path(which_node))
    node_candidates.extend(
        [
            Path(r"C:\Program Files\nodejs\node.exe"),
            Path(r"C:\Program Files (x86)\nodejs\node.exe"),
        ]
    )
    for node_candidate in node_candidates:
        if node_candidate.is_file():
            datas.append((str(node_candidate), "."))
            break
else:
    # Fallback statique historique (export Next.js dans frontend/out)
    frontend_out = DESKTOP_DIR / "frontend_out"
    if frontend_out.exists():
        datas.append((str(frontend_out), "frontend_out"))
    elif (FRONTEND_DIR / "out").exists():
        datas.append((str(FRONTEND_DIR / "out"), "frontend_out"))

# Icône
icon_path = FRONTEND_DIR / "public" / "favicon.ico"
if not icon_path.exists() or icon_path.stat().st_size == 0:
    icon_path = None

# Fichiers cachés (pour PyInstaller)
hiddenimports = [
    "uvicorn.logging",
    "uvicorn.loops.auto",
    "uvicorn.protocols.http.auto",
    "uvicorn.protocols.websockets.auto",
    "uvicorn.lifespan.on",
    "aiosqlite",
    "sqlalchemy.dialects.sqlite",
    "sqlalchemy.dialects.sqlite.aiosqlite",
    "pydantic_core",
    "pydantic_core._pydantic_core",
    "passlib.handlers.bcrypt",
    "jose",
    "redis",
    "httpx",
    "pyotp",
    "structlog",
    "tenacity",
    "prometheus_client",
    "rapidfuzz",
    "email_validator",
    "multipart",
    "alembic",
    "alembic.runtime.migration",
    "alembic.operations.ops",
    "app.config",
    "app.database",
    "app.models",
    "app.models.base",
    "app.models.user",
    "app.models.organization",
    "app.models.account",
    "app.models.transaction",
    "app.models.invoice",
    "app.models.payment",
    "app.models.journal",
    "app.models.quote",
    "app.models.recurring",
    "app.models.subscription",
    "app.models.tax",
    "app.models.balance_sheet",
    "app.models.bank_connection",
    "app.models.notification",
    "app.models.dashboard",
    "app.models.audit_log",
    "app.models.bilan_history",
    "app.api.v1.router",
    "app.api.v1.endpoints.accounts",
    "app.api.v1.endpoints.audit_logs",
    "app.api.v1.endpoints.auth",
    "app.api.v1.endpoints.balance_history",
    "app.api.v1.endpoints.balance_sheet",
    "app.api.v1.endpoints.clients",
    "app.api.v1.endpoints.health",
    "app.api.v1.endpoints.invoices",
    "app.api.v1.endpoints.journals",
    "app.api.v1.endpoints.notifications",
    "app.api.v1.endpoints.organizations",
    "app.api.v1.endpoints.payments",
    "app.api.v1.endpoints.quotes",
    "app.api.v1.endpoints.reports",
    "app.api.v1.endpoints.system",
    "app.api.v1.endpoints.taxes",
    "app.api.v1.endpoints.transactions",
    "app.api.v1.endpoints.users",
    "app.api.v1.endpoints.roadmap_modules",
    "app.api.v1.deps",
    "app.core.security",
    "app.core.exceptions",
    "app.middleware.error_handler",
    "app.middleware.slash_redirect",
    "app.main",
    "app.models.client",
    "app.api.v1.endpoints.payment_methods",
    "app.schemas",
    "app.schemas.account",
    "app.schemas.audit_log",
    "app.schemas.auth",
    "app.schemas.balance_sheet",
    "app.schemas.bank_connection",
    "app.schemas.base",
    "app.schemas.client",
    "app.schemas.common",
    "app.schemas.invoice",
    "app.schemas.journal",
    "app.schemas.notification",
    "app.schemas.organization",
    "app.schemas.payment",
    "app.schemas.quote",
    "app.schemas.tax",
    "app.schemas.transaction",
    "app.schemas.user",
    "app.repositories",
    "app.repositories.account",
    "app.repositories.account_repo",
    "app.repositories.base",
    "app.repositories.invoice",
    "app.repositories.invoice_repo",
    "app.repositories.payment",
    "app.core.pagination",
    "app.core.validators",
    "app.services.roadmap_service",
    "app.services.balance_sheet_service",
    "app.services.audit_service",
    "seed_demo",
    "greenlet",
    "sqlalchemy.ext.asyncio",
]

# Exclusions : uniquement des modules lourds/optionnels JAMAIS importes par l'app.
# (Ne jamais exclure la stdlib critique : sqlite3, json, decimal, datetime,
# argparse, urllib... PyInstaller casse alors l'exe au runtime.)
excludes = [
    "tkinter",
    "matplotlib",
    "pandas",
    "scipy",
    "cv2",
    "torch",
    "tensorflow",
    "jupyter",
    "notebook",
    "IPython",
    "pytest",
]

a = Analysis(
    ["launcher.py"],
    pathex=[str(DESKTOP_DIR), str(BACKEND_DIR), str(PROJECT_ROOT)],
    binaries=[],
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=excludes,
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=None,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=None)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.zipfiles,
    a.datas,
    [],
    name="Application_Comptable",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,  # UPX absent/non fiable sur les postes cibles
    upx_exclude=[],
    runtime_tmpdir=None,
    console=True,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=str(icon_path) if icon_path else None,
)