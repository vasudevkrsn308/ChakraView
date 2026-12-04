"""ChakraView API application factory."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core import upstash
from app.core.config import get_settings
from app.core.db import dispose_engine
from app.core.errors import install_error_handlers
from app.core.logging import configure_logging
from app.core.redis import close_redis
from app.core.request_context import RequestContextMiddleware
from app.modules.auth.middleware import auth_context_middleware
from app.modules.auth.router import router as auth_router
from app.modules.health.router import router as health_router
from app.modules.learning.router import router as learning_router
from app.modules.me.router import router as me_router
from app.modules.messages.router import router as messages_router
from app.modules.reports.router import router as reports_router
from app.modules.urls.router import router as urls_router

API_PREFIX = "/api/v1"


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncGenerator[None]:
    yield
    await dispose_engine()
    await close_redis()
    await upstash.close()


def create_app() -> FastAPI:
    settings = get_settings()
    configure_logging(json=settings.app_env != "development")

    docs = not settings.is_production
    app = FastAPI(
        title="ChakraView API",
        version="0.1.0",
        lifespan=lifespan,
        docs_url=f"{API_PREFIX}/docs" if docs else None,
        redoc_url=None,
        openapi_url=f"{API_PREFIX}/openapi.json" if docs else None,
    )

    # Production traffic is same-origin through the web app; CORS is a dev convenience only.
    if settings.cors_origins and not settings.is_production:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origins,
            allow_credentials=True,
            allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
            allow_headers=["Content-Type", "X-CSRF-Token", "X-Request-ID"],
        )
    # Order: request id + body limit (outermost) -> auth context + CSRF -> routes.
    app.middleware("http")(auth_context_middleware)
    app.add_middleware(RequestContextMiddleware)
    install_error_handlers(app)

    app.include_router(health_router, prefix=API_PREFIX)
    app.include_router(urls_router, prefix=API_PREFIX)
    app.include_router(messages_router, prefix=API_PREFIX)
    app.include_router(auth_router, prefix=API_PREFIX)
    app.include_router(reports_router, prefix=API_PREFIX)
    app.include_router(learning_router, prefix=API_PREFIX)
    app.include_router(me_router, prefix=API_PREFIX)
    return app


app = create_app()
