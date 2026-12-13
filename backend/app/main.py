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
from app.core.router import router as core_router
from app.core.server_control import get_health_payload
from app.factories.agents.router import router as agents_router, seed_agents_data
from app.factories.astro.router import router as astro_router, seed_astro_data
from app.factories.algebra.router import router as algebra_router, seed_algebra_data
from app.factories.algorithms.router import router as algorithms_router, seed_algorithms_data
from app.factories.biochem.router import router as biochem_router, seed_biochem_data
from app.factories.calculus.router import router as calculus_router, seed_calculus_data
from app.factories.cellbio.router import router as cellbio_router, seed_cellbio_data
from app.factories.cissp.router import router as cissp_router, seed_cissp_data
from app.factories.cogpsych.router import router as cogpsych_router, seed_cogpsych_data
from app.factories.culinary.router import router as culinary_router, seed_culinary_data
from app.factories.cyber.router import router as cyber_router, seed_cyber_data
from app.factories.decision.router import router as decision_router
from app.factories.decision.service import seed_decision_data
from app.factories.deepdive.router import router as deepdive_router
from app.factories.deepdive.service import seed_deepdive_data
from app.factories.distiller.router import router as distiller_router
from app.factories.feynman.router import router as feynman_router
from app.factories.feynman.service import seed_feynman_data
from app.factories.mathlab.router import router as mathlab_router
from app.factories.economics.router import router as economics_router, seed_economics_data
from app.factories.gamedesign.router import router as gamedesign_router, seed_gamedesign_data
from app.factories.gameeng.router import router as gameeng_router, seed_gameeng_data
from app.factories.genchem.router import router as genchem_router, seed_genchem_data
from app.factories.geopolitics.router import router as geopolitics_router, seed_geopolitics_data
from app.factories.inkwell.router import router as inkwell_router, seed_inkwell_data
from app.factories.linalg.router import router as linalg_router, seed_linalg_data
from app.factories.llm.router import router as llm_router, seed_llm_data
from app.factories.logic.router import router as logic_router, seed_logic_data
from app.factories.ml.router import router as ml_router, seed_ml_data
from app.factories.music.router import router as music_router, seed_music_data
from app.factories.networking.router import router as networking_router, seed_networking_data
from app.factories.orgo.router import router as orgo_router, seed_orgo_data
from app.factories.physics.router import router as physics_router, seed_physics_data
from app.factories.probstats.router import router as probstats_router, seed_probstats_data
from app.factories.quantum.router import router as quantum_router, seed_quantum_data
from app.factories.religion.router import router as religion_router, seed_religion_data
from app.factories.rhetoric.router import router as rhetoric_router, seed_rhetoric_data
from app.factories.systems.router import router as systems_router, seed_systems_data


@asynccontextmanager
async def lifespan(_app: FastAPI):
    database.init_db()
    with database.SessionLocal() as db:
        ensure_default_settings(db)
        seed_orgo_data(db, force=False)
        seed_genchem_data(db, force=False)
        seed_biochem_data(db, force=False)
        seed_culinary_data(db, force=False)
        seed_quantum_data(db, force=False)
        seed_cyber_data(db, force=False)
        seed_inkwell_data(db, force=False)
        seed_cissp_data(db, force=False)
        seed_ml_data(db, force=False)
        seed_llm_data(db, force=False)
        seed_agents_data(db, force=False)
        seed_gamedesign_data(db, force=False)
        seed_gameeng_data(db, force=False)
        seed_linalg_data(db, force=False)
        seed_probstats_data(db, force=False)
        seed_networking_data(db, force=False)
        seed_physics_data(db, force=False)
        seed_algebra_data(db, force=False)
        seed_calculus_data(db, force=False)
        seed_systems_data(db, force=False)
        seed_cellbio_data(db, force=False)
        seed_algorithms_data(db, force=False)
        seed_economics_data(db, force=False)
        seed_rhetoric_data(db, force=False)
        seed_cogpsych_data(db, force=False)
        seed_logic_data(db, force=False)
        seed_deepdive_data(db, force=False)
        seed_decision_data(db, force=False)
        seed_feynman_data(db, force=False)
        seed_music_data(db, force=False)
        seed_astro_data(db, force=False)
        seed_geopolitics_data(db, force=False)
        seed_religion_data(db, force=False)
    database.checkpoint_db("PASSIVE")
    try:
        yield
    finally:
        database.checkpoint_db("TRUNCATE")
        database.engine.dispose()


app = FastAPI(
    title="CogWorks — Interactive Knowledge Factories",
    version="2.6.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5150",
        "http://127.0.0.1:5150",
    ],
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(core_router)
app.include_router(orgo_router)
app.include_router(genchem_router)
app.include_router(biochem_router)
app.include_router(culinary_router)
app.include_router(quantum_router)
app.include_router(cyber_router)
app.include_router(inkwell_router)
app.include_router(cissp_router)
app.include_router(ml_router)
app.include_router(llm_router)
app.include_router(agents_router)
app.include_router(gamedesign_router)
app.include_router(gameeng_router)
app.include_router(linalg_router)
app.include_router(probstats_router)
app.include_router(networking_router)
app.include_router(physics_router)
app.include_router(algebra_router)
app.include_router(calculus_router)
app.include_router(systems_router)
app.include_router(cellbio_router)
app.include_router(algorithms_router)
app.include_router(economics_router)
app.include_router(rhetoric_router)
app.include_router(cogpsych_router)
app.include_router(logic_router)
app.include_router(deepdive_router)
app.include_router(distiller_router)
app.include_router(decision_router)
app.include_router(mathlab_router)
app.include_router(feynman_router)
app.include_router(music_router)
app.include_router(astro_router)
app.include_router(geopolitics_router)
app.include_router(religion_router)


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
                return FileResponse(candidate)
        return FileResponse(_dist_root / "index.html", headers={"Cache-Control": "no-store"})
