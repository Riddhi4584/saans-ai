"""SAANS AI - FastAPI Application Entry Point."""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from app.config import settings
from app.database import init_db, get_db
from app.core.security import SecurityHeadersMiddleware
from app.core.rate_limiter import RateLimitMiddleware

# API Routers
from app.api.aqi_router import router as aqi_router
from app.api.planner_router import router as planner_router
from app.api.indoor_router import router as indoor_router
from app.api.chat_router import router as chat_router
from app.api.impact_router import router as impact_router
from app.api.family_router import router as family_router
from app.api.community_router import router as community_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: initialize database and warm up caches."""
    init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="Intelligent Urban Air Quality Assistant for personalized routines, indoor air safety, and community impact.",
    lifespan=lifespan
)

# 1. Defensive Security Headers
app.add_middleware(SecurityHeadersMiddleware)

# 2. Rate Limiting Middleware
app.add_middleware(
    RateLimitMiddleware,
    max_requests=settings.RATE_LIMIT_REQUESTS_PER_MINUTE,
    window_seconds=60
)

# 3. CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Mount Routers under /api/v1
app.include_router(aqi_router, prefix="/api/v1")
app.include_router(planner_router, prefix="/api/v1")
app.include_router(indoor_router, prefix="/api/v1")
app.include_router(chat_router, prefix="/api/v1")
app.include_router(impact_router, prefix="/api/v1")
app.include_router(family_router, prefix="/api/v1")
app.include_router(community_router, prefix="/api/v1")


# Frontend dist path for unified single-server deployment
frontend_dist = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "frontend", "dist")
assets_dir = os.path.join(frontend_dist, "assets")

if os.path.exists(assets_dir):
    app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")


@app.get("/", include_in_schema=False)
async def serve_root():
    """Serve frontend React SPA if built; fallback to JSON info."""
    index_file = os.path.join(frontend_dist, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return {
        "app": settings.APP_NAME,
        "version": settings.VERSION,
        "status": "operational",
        "docs_url": "/docs"
    }


@app.get("/api/info")
async def api_info():
    """Root info endpoint."""
    return {
        "app": settings.APP_NAME,
        "version": settings.VERSION,
        "status": "operational",
        "docs_url": "/docs"
    }


@app.get("/api/v1/health")
async def health_check():
    """Health check endpoint verifying database connectivity."""
    db_healthy = False
    try:
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT 1")
            db_healthy = cursor.fetchone()[0] == 1
    except Exception:
        db_healthy = False

    return {
        "status": "healthy" if db_healthy else "degraded",
        "database": "connected" if db_healthy else "error",
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT
    }
