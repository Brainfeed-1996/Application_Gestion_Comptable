"""Réécriture interne des redirections "slash final" (307 Starlette).

Contexte : le rewrite Next.js ``/api/v1/:path*`` retire le slash final
avant de proxifier vers FastAPI. Les routes de collection étant
définies avec slash (``/accounts/``), Starlette répond alors un 307
avec une URL absolue vers le backend (:8001), qui "fuite" hors du
proxy same-origin :3000.

Ce middleware ASGI intercepte ces 307/308 dont la cible ne diffère
que par le slash final, rejoue la requête en interne sur le bon
chemin (corps mis en cache, donc POST préservés) et ne renvoie que
la réponse finale au client. Aucune redirection n'est exposée.
"""

from __future__ import annotations

from urllib.parse import urlsplit

_MAX_BUFFER_BYTES = 10 * 1024 * 1024
_REDIRECT_STATUSES = (307, 308)


class SlashRedirectRewriteMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope.get("type") != "http" or scope.get("slash_redirect_retried"):
            await self.app(scope, receive, send)
            return

        content_length = 0
        for key, value in scope.get("headers", []):
            if key == b"content-length":
                try:
                    content_length = int(value)
                except ValueError:
                    content_length = 0
                break
        if content_length > _MAX_BUFFER_BYTES:
            await self.app(scope, receive, send)
            return

        body = b""
        while True:
            message = await receive()
            if message["type"] == "http.request":
                body += message.get("body", b"")
                if not message.get("more_body", False):
                    break
            else:
                break

        call_count = 0

        async def replay_receive():
            nonlocal call_count
            call_count += 1
            if call_count == 1:
                return {"type": "http.request", "body": body, "more_body": False}
            return await receive()

        redirect_target: list[str] = []

        async def capture_send(message):
            if (
                message["type"] == "http.response.start"
                and message.get("status") in _REDIRECT_STATUSES
            ):
                location = ""
                for key, value in message.get("headers", []):
                    if key == b"location":
                        location = value.decode("latin-1")
                        break
                if location:
                    target_path = urlsplit(location).path
                    current_path = scope.get("path", "")
                    if (
                        target_path != current_path
                        and target_path.rstrip("/") == current_path.rstrip("/")
                    ):
                        redirect_target.append(location)
                        return
            if redirect_target:
                return
            await send(message)

        await self.app(scope, replay_receive, capture_send)

        if not redirect_target:
            return

        parts = urlsplit(redirect_target[0])
        new_scope = dict(scope)
        new_scope["path"] = parts.path
        new_scope["raw_path"] = parts.path.encode("latin-1")
        if parts.query:
            new_scope["query_string"] = parts.query.encode("latin-1")
        new_scope["slash_redirect_retried"] = True
        await self.app(new_scope, replay_receive, send)
