"""Regression tests for CogWorks backend hygiene, modular registry, Scoop exporters & chemqual AI hook."""

from __future__ import annotations

import collections
import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v320_backend_hygiene.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.core.ai_engine import AiUnavailableError  # noqa: E402
from app.core.registry import ACTIVE_FACTORIES, FACTORIES_BY_ID, REGISTERED_FACTORIES  # noqa: E402
from app.core.router import router as core_router  # noqa: E402
from app.core.video_router import router as video_router  # noqa: E402
from app.database import SessionLocal, init_db  # noqa: E402
from app.factories.chemqual.engine import evaluate_oral_defense  # noqa: E402
from app.factories.scoop import export_booklet, export_epub, export_text, exporters, service  # noqa: E402


def test_zero_duplicate_routes_across_all_routers():
    seen = collections.Counter()
    routers = [core_router, video_router] + [f.router for f in ACTIVE_FACTORIES if f.router is not None]
    for rt in routers:
        for route in rt.routes:
            if hasattr(route, "path"):
                seen[(tuple(sorted(route.methods or [])), route.path)] += 1
    dups = {k: v for k, v in seen.items() if v > 1}
    assert dups == {}, f"Duplicate FastAPI endpoints found: {dups}"


def test_modular_registry_wing_counts():
    assert len(REGISTERED_FACTORIES) == 60
    assert len(ACTIVE_FACTORIES) == 60
    assert len(FACTORIES_BY_ID) == 60
    by_wing = collections.Counter(f.wing for f in REGISTERED_FACTORIES)
    assert dict(by_wing) == {"lore": 42, "forge": 11, "press": 2, "missions": 5}


def test_scoop_modular_exporters_facade_compatibility():
    assert service.render_issue_html is exporters.render_issue_html
    assert exporters.render_issue_booklet_html is export_booklet.render_issue_booklet_html
    assert exporters.build_issue_epub_bytes is export_epub.build_issue_epub_bytes
    assert exporters.render_issue_email_html is export_text.render_issue_email_html
    assert exporters.render_issue_markdown is export_text.render_issue_markdown
    assert exporters.build_issue_video_source_text is export_text.build_issue_video_source_text


def test_chemqual_oral_ai_hook_invokes_generate_text_and_handles_unavailable(monkeypatch):
    import app.core.ai_engine as ai_engine

    init_db()
    db = SessionLocal()
    try:
        # 1. Mock generate_text returning a Committee Pushback string
        monkeypatch.setattr(
            ai_engine,
            "generate_text",
            lambda _db, _sys, _usr, temperature=0.35: ("Verify Hg(0) does not react with free pyridine ligand.", "mock"),
        )
        res_ok = evaluate_oral_defense(
            "oral_suzuki_cat",
            "Run Hg(0) drop test, Maitlis filtration, ICP-MS blank controls and check boronate transmetallation.",
            use_ai=True,
            db=db,
        )
        assert "Hg(0)" in res_ok["ai_committee_note"]
        assert res_ok["score_100"] > 0

        # 2. Mock AiUnavailableError -> degrades cleanly to empty AI note
        def _raise_unavailable(*_args, **_kwargs):
            raise AiUnavailableError("No key")

        monkeypatch.setattr(ai_engine, "generate_text", _raise_unavailable)
        res_fallback = evaluate_oral_defense(
            "oral_suzuki_cat",
            "Run Hg(0) drop test and check boronate transmetallation.",
            use_ai=True,
            db=db,
        )
        assert res_fallback["ai_committee_note"] == ""
        assert res_fallback["band"] in {"Committee Pass", "Conditional Defense", "Needs Deeper Rigor"}
    finally:
        db.close()
