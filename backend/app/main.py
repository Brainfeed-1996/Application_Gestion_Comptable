"""Main entry point for FastAPI application."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.config import settings
from app.core.exceptions import AppException
from app.database import close_database, create_tables
from app.middleware.error_handler import setup_error_handlers
from app.middleware.slash_redirect import SlashRedirectRewriteMiddleware


async def _handle_app_exception(request, exc: AppException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail},
        headers=exc.headers,
    )


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    await create_tables()
    yield
    await close_database()


app = FastAPI(
    title="Accounting API",
    description="Application comptable - API REST",
    version=settings.version,
    lifespan=lifespan,
)

app.add_middleware(SlashRedirectRewriteMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=settings.cors_credentials,
    allow_methods=settings.cors_methods,
    allow_headers=settings.cors_headers,
)

app.add_exception_handler(AppException, _handle_app_exception)
setup_error_handlers(app)
app.include_router(api_router, prefix="/api/v1")


@app.get("/health")
async def health_check():
    return {"status": "ok", "version": settings.version}
