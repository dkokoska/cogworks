"""FastAPI entrypoint for CogWorks Knowledge Factory Suite."""

from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app import database
from app.core.ai_engine import ensure_default_settings
from app.core.registry import ACTIVE_FACTORIES, SUITE_META
from app.core.router import router as core_router
from app.core.server_control import get_health_payload
from app.core.video_router import router as video_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    database.init_db()
    with database.SessionLocal() as db:
        ensure_default_settings(db)
        for spec in ACTIVE_FACTORIES:
            if spec.seed_fn is not None:
                spec.seed_fn(db, force=False)
    database.checkpoint_db("PASSIVE")
    try:
        yield
    finally:
        database.checkpoint_db("TRUNCATE")
        database.engine.dispose()


app = FastAPI(
    title="CogWorks — Interactive Knowledge Factories",
    version=SUITE_META["version"],
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5150",
        "http://127.0.0.1:5150",
    ],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+|[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.ts\.net)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(core_router)
app.include_router(video_router)
for spec in ACTIVE_FACTORIES:
    if spec.router is not None:
        app.include_router(spec.router)


@app.get("/api/health")
def health():
    return get_health_payload()


FRONTEND_DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="frontend_assets")

    _dist_root = FRONTEND_DIST.resolve()

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        if full_path:
            candidate = (_dist_root / full_path).resolve()
            if candidate.is_relative_to(_dist_root) and candidate.is_file():
                if full_path == "manifest.webmanifest":
                    return FileResponse(
                        candidate,
                        media_type="application/manifest+json",
                        headers={"Cache-Control": "no-cache"},
                    )
                if full_path == "sw.js":
                    return FileResponse(
                        candidate,
                        media_type="application/javascript",
                        headers={"Cache-Control": "no-cache"},
                    )
                return FileResponse(candidate)
        return FileResponse(_dist_root / "index.html", headers={"Cache-Control": "no-store"})
