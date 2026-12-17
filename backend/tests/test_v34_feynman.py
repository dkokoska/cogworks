"""Tests for CogWorks v3.4.0 Feynman Teach-Back Studio upgrades & cross-studio bridges."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.core.models import CodexNote, SrsCard
from app.database import SessionLocal
from app.factories.inkwell.models import InkwellSubmission
from app.main import app


def test_feynman_expanded_lore_jumps_and_bridges():
    created_session_id: int | None = None
    minted_card_ids: list[str] = []
    codex_note_id: int | None = None
    inkwell_submission_id: int | None = None

    with TestClient(app) as client:
        try:
            # 1. Expanded Lore Jump auto-detection across newer Lore studios (neuro / finlit)
            neuro_audit = client.post(
                "/api/factories/feynman/audit",
                json={
                    "concept_title": "How an Action Potential Fires Down an Axon",
                    "audience_persona": "curious_kid",
                    "source_factory_id": "",
                    "explanation": (
                        "In a hodgkin-huxley synapse, sodium gates open once voltage crosses a threshold, "
                        "creating a brief spike driven by the nernst potential that sweeps to the next axon terminal."
                    ),
                },
            )
            assert neuro_audit.status_code == 200
            session_data = neuro_audit.json()
            created_session_id = session_data["id"]
            assert "grade" not in str(session_data["audit"]).lower()
            jump_fids = {j["factory_id"]: j for j in session_data["audit"]["lore_jumps"]}
            assert "neuro" in jump_fids
            assert jump_fids["neuro"]["tab"] == "codex"

            # 2. Mint SM-2 Flashcards bridge into quantum Proving Grounds
            mint_res = client.post(
                f"/api/factories/feynman/sessions/{created_session_id}/mint-srs",
                json={"factory_id": "quantum"},
            )
            assert mint_res.status_code == 200
            mint_data = mint_res.json()
            assert mint_data["ok"] is True
            assert mint_data["minted_now"] >= 2
            assert mint_data["factory_id"] == "quantum"
            minted_card_ids = list(mint_data["minted_ids"])
            assert mint_data["session"]["minted_srs_count"] == mint_data["minted_now"]

            srs_list = client.get("/api/srs/cards?factory_id=quantum").json()["cards"]
            srs_by_id = {c["id"]: c for c in srs_list}
            for cid in minted_card_ids:
                assert cid in srs_by_id
                assert srs_by_id[cid]["card_type"] == "feynman"

            # 3. Send to Lore Codex bridge (defaults empty chapter_id -> quantum-ch-0)
            codex_res = client.post(
                f"/api/factories/feynman/sessions/{created_session_id}/send-codex",
                json={"factory_id": "quantum", "chapter_id": ""},
            )
            assert codex_res.status_code == 200
            codex_data = codex_res.json()
            assert codex_data["ok"] is True
            assert codex_data["chapter_id"] == "quantum-ch-0"
            codex_note_id = codex_data["codex_note_id"]
            assert codex_data["session"]["sent_to_codex_chapter"] == "quantum-ch-0"

            notes = client.get("/api/codex/notes?factory_id=quantum&chapter_id=quantum-ch-0").json()["notes"]
            assert any(n["id"] == codex_note_id and n["lens"] == "feynman" for n in notes)

            # 4. Send to Inkwell bridge
            ink_res = client.post(f"/api/factories/feynman/sessions/{created_session_id}/send-inkwell")
            assert ink_res.status_code == 200
            ink_data = ink_res.json()
            assert ink_data["ok"] is True
            inkwell_submission_id = ink_data["submission_id"]
            assert inkwell_submission_id > 0
            assert ink_data["rubric_name"]
            assert ink_data["session"]["sent_to_inkwell_id"] == inkwell_submission_id

            # 5. Error handling: missing session or unknown factory returns HTTP 400
            assert (
                client.post(
                    "/api/factories/feynman/sessions/999999/mint-srs",
                    json={"factory_id": "quantum"},
                ).status_code
                == 400
            )
            assert (
                client.post(
                    f"/api/factories/feynman/sessions/{created_session_id}/mint-srs",
                    json={"factory_id": "not-a-real-factory"},
                ).status_code
                == 400
            )
            assert (
                client.post(
                    f"/api/factories/feynman/sessions/{created_session_id}/send-codex",
                    json={"factory_id": "not-a-real-factory"},
                ).status_code
                == 400
            )
            assert client.post("/api/factories/feynman/sessions/999999/send-inkwell").status_code == 400
        finally:
            if created_session_id is not None:
                client.delete(f"/api/factories/feynman/sessions/{created_session_id}")
            db = SessionLocal()
            try:
                if minted_card_ids:
                    for card in db.query(SrsCard).filter(SrsCard.id.in_(minted_card_ids)).all():
                        db.delete(card)
                if codex_note_id is not None:
                    note = db.get(CodexNote, codex_note_id)
                    if note:
                        db.delete(note)
                if inkwell_submission_id is not None:
                    sub = db.get(InkwellSubmission, inkwell_submission_id)
                    if sub:
                        db.delete(sub)
                db.commit()
            finally:
                db.close()
