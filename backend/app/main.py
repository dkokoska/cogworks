"""FastAPI entrypoint for CogWorks Knowledge Factory Suite."""

from __future__ import annotations

from contextlib import asynccontextmanager
import ipaddress
import os
from pathlib import Path
import re
from urllib.parse import urlparse

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app import database
from app.core.ai_engine import ensure_default_settings
from app.core.registry import ACTIVE_FACTORIES, SUITE_META
from app.core.router import router as core_router
from app.core.server_control import get_health_payload
from app.core.video_router import router as video_router

_MUTATING_METHODS = {"POST", "PUT", "PATCH", "DELETE"}
_LOOPBACK_PEERS = {"127.0.0.1", "::1"}
_TAILSCALE_CGNAT = ipaddress.ip_network("100.64.0.0/10")
_LOCAL_CORS_ORIGIN_RE = re.compile(
    r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+)(:\d+)?$",
    re.IGNORECASE,
)


def _env_allowed_origins() -> set[str]:
    raw = os.environ.get("COGWORKS_ALLOWED_ORIGINS", "")
    return {item.strip().rstrip("/").lower() for item in raw.split(",") if item.strip()}


def _is_trusted_origin(origin: str, request: Request) -> bool:
    clean_origin = origin.strip().rstrip("/")
    if not clean_origin:
        return True
    parsed = urlparse(clean_origin)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        return False
    host = parsed.hostname.strip().lower().rstrip(".")
    if host in ("localhost", "127.0.0.1", "::1"):
        return True
    if clean_origin.lower() in _env_allowed_origins():
        return True
    tailnet = os.environ.get("COGWORKS_TAILNET_DOMAIN", "").strip().lower()
    if tailnet:
        suffix = tailnet if tailnet.startswith(".") else f".{tailnet}"
        if host.endswith(suffix) or host == suffix.lstrip("."):
            return True
    try:
        ip = ipaddress.ip_address(host)
        if ip.version == 6 and ip.ipv4_mapped is not None:
            ip = ip.ipv4_mapped
        if ip.is_loopback or ip.is_private:
            return True
        if ip.version == 4 and ip in _TAILSCALE_CGNAT:
            return True
    except ValueError:
        pass
    host_hdr = (request.headers.get("host") or "").strip()
    if host_hdr:
        req_host = (urlparse(f"http://{host_hdr}").hostname or "").lower().rstrip(".")
        if req_host and host == req_host:
            return True
    peer = request.client.host if request.client else ""
    if peer in _LOOPBACK_PEERS:
        fwd_host = (request.headers.get("x-forwarded-host") or "").split(",")[0].strip()
        if fwd_host:
            req_fwd_host = (urlparse(f"http://{fwd_host}").hostname or "").lower().rstrip(".")
            if req_fwd_host and host == req_fwd_host:
                return True
    return False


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


@app.middleware("http")
async def _enforce_origin_and_csrf(request: Request, call_next):
    if request.method in _MUTATING_METHODS and (request.url.path or "").startswith("/api/"):
        fetch_site = (request.headers.get("sec-fetch-site") or "").strip().lower()
        if fetch_site == "cross-site":
            return JSONResponse(
                status_code=403,
                content={"detail": "Cross-site request blocked by CogWorks CSRF policy."},
            )
        origin = (request.headers.get("origin") or "").strip()
        if origin and not _is_trusted_origin(origin, request):
            return JSONResponse(
                status_code=403,
                content={"detail": "Cross-origin request blocked by CogWorks origin policy."},
            )
    return await call_next(request)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5150",
        "http://127.0.0.1:5150",
        *sorted(_env_allowed_origins()),
    ],
    allow_origin_regex=_LOCAL_CORS_ORIGIN_RE.pattern,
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
