"""Middleware slash-redirect : les 307 Starlette ne doivent pas fuiter."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.middleware.slash_redirect import SlashRedirectRewriteMiddleware


def _client() -> TestClient:
    app = FastAPI()
    app.add_middleware(SlashRedirectRewriteMiddleware)

    @app.get("/items/")
    async def list_items():
        return [{"id": 1}]

    @app.post("/items/", status_code=201)
    async def create_item(payload: dict):
        return {"created": payload}

    @app.get("/plain")
    async def plain():
        return {"ok": True}

    return TestClient(app, raise_server_exceptions=False)


def test_get_without_slash_served_internally():
    client = _client()
    response = client.get("/items", follow_redirects=False)
    assert response.status_code == 200
    assert response.json() == [{"id": 1}]


def test_get_with_slash_unchanged():
    client = _client()
    response = client.get("/items/")
    assert response.status_code == 200


def test_post_without_slash_body_preserved():
    client = _client()
    response = client.post("/items", json={"name": "x"}, follow_redirects=False)
    assert response.status_code == 201
    assert response.json() == {"created": {"name": "x"}}


def test_non_slash_route_unaffected():
    client = _client()
    response = client.get("/plain")
    assert response.status_code == 200


def test_unknown_path_still_404():
    client = _client()
    response = client.get("/missing", follow_redirects=False)
    assert response.status_code == 404
