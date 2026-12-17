"""Tests for CogWorks v3.4.0 Formula Graph Workbench upgrades & cross-studio bridges."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.core.models import CodexNote, SrsCard
from app.database import SessionLocal
from app.main import app


def test_mathlab_full_state_worksheets_and_bridges():
    ws_id: int | None = None
    codex_note_id: int | None = None
    minted_card_ids: list[str] = []

    with TestClient(app) as client:
        try:
            # 1. Save full-state worksheet with extra_formulas, params, and notes
            ws_res = client.post(
                "/api/factories/mathlab/worksheets",
                json={
                    "title": "Damped Wave Overlay",
                    "formula": "f(x) = a*sin(b*x)",
                    "extra_formulas": ["g(x) = 0.5*x"],
                    "params": {"a": 1.8, "b": 2.4},
                    "notes": "Compare envelope amplitude vs linear slope.",
                    "x_min": -4.0,
                    "x_max": 4.0,
                    "y_min": -3.0,
                    "y_max": 3.0,
                },
            )
            assert ws_res.status_code == 200
            ws_data = ws_res.json()
            ws_id = ws_data["id"]
            assert ws_data["extra_formulas"] == ["g(x) = 0.5*x"]
            assert ws_data["params"] == {"a": 1.8, "b": 2.4}
            assert ws_data["notes"] == "Compare envelope amplitude vs linear slope."

            listed = client.get("/api/factories/mathlab/worksheets").json()["worksheets"]
            hit = next(w for w in listed if w["id"] == ws_id)
            assert hit["params"] == {"a": 1.8, "b": 2.4}

            # 2. PATCH worksheet title & notes
            patch_res = client.patch(
                f"/api/factories/mathlab/worksheets/{ws_id}",
                json={"title": "Damped Wave v2", "notes": "Updated observation note."},
            )
            assert patch_res.status_code == 200
            patched = patch_res.json()
            assert patched["title"] == "Damped Wave v2"
            assert patched["notes"] == "Updated observation note."

            # 3. Send formula breakdown to Lore Codex (defaults chapter_id -> calculus-ch-0)
            codex_res = client.post(
                "/api/factories/mathlab/send-codex",
                json={
                    "formula": "f(x) = x^3 - 3x",
                    "factory_id": "calculus",
                    "chapter_id": "",
                    "title": "Cubic Extrema",
                    "notes": "Local max at x=-1, min at x=1.",
                },
            )
            assert codex_res.status_code == 200
            codex_data = codex_res.json()
            assert codex_data["ok"] is True
            assert codex_data["chapter_id"] == "calculus-ch-0"
            codex_note_id = codex_data["codex_note_id"]

            notes = client.get("/api/codex/notes?factory_id=calculus&chapter_id=calculus-ch-0").json()["notes"]
            assert any(n["id"] == codex_note_id and n["lens"] == "formula" for n in notes)

            # 4. Mint SM-2 Flashcards for f(x) = x^3 - 3x
            mint_res = client.post(
                "/api/factories/mathlab/mint-srs",
                json={
                    "formula": "f(x) = x^3 - 3x",
                    "factory_id": "calculus",
                    "title": "Cubic Extrema",
                },
            )
            assert mint_res.status_code == 200
            mint_data = mint_res.json()
            assert mint_data["ok"] is True
            assert mint_data["minted_now"] >= 2
            minted_card_ids = list(mint_data["minted_ids"])

            srs_cards = client.get("/api/srs/cards?factory_id=calculus").json()["cards"]
            srs_by_id = {c["id"]: c for c in srs_cards}
            for cid in minted_card_ids:
                assert cid in srs_by_id
                assert srs_by_id[cid]["card_type"] == "mathlab"

            # 5. Error handling
            assert client.patch("/api/factories/mathlab/worksheets/999999", json={"title": "Missing"}).status_code == 404
            assert (
                client.post(
                    "/api/factories/mathlab/send-codex",
                    json={"formula": "x^2", "factory_id": "unknown-studio"},
                ).status_code
                == 400
            )
            assert (
                client.post(
                    "/api/factories/mathlab/mint-srs",
                    json={"formula": "x^2", "factory_id": "unknown-studio"},
                ).status_code
                == 400
            )
        finally:
            if ws_id is not None:
                client.delete(f"/api/factories/mathlab/worksheets/{ws_id}")
            db = SessionLocal()
            try:
                if codex_note_id is not None:
                    note = db.get(CodexNote, codex_note_id)
                    if note:
                        db.delete(note)
                if minted_card_ids:
                    for card in db.query(SrsCard).filter(SrsCard.id.in_(minted_card_ids)).all():
                        db.delete(card)
                db.commit()
            finally:
                db.close()
