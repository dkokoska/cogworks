"""Tests for CogWorks v3.4.0 Missions Wing upgrades (Deep Dive URL fetch, SM-2 minting & Exam safety)."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.core.models import SrsCard
from app.database import SessionLocal
from app.main import app


def test_deepdive_mint_srs_and_url_extraction(monkeypatch):
    minted_card_ids: list[str] = []

    with TestClient(app) as client:
        try:
            dossiers = client.get("/api/factories/deepdive/dossiers").json()["dossiers"]
            riemann = next(d for d in dossiers if d["slug"] == "riemann-hypothesis")
            did = riemann["id"]

            # 1. Mint SM-2 Flashcards from Dossier Depth Ladder & Key Equations
            mint_res = client.post(
                f"/api/factories/deepdive/dossiers/{did}/mint-srs",
                json={"factory_id": "calculus"},
            )
            assert mint_res.status_code == 200
            mint_data = mint_res.json()
            assert mint_data["ok"] is True
            assert mint_data["minted_now"] >= 2
            assert mint_data["factory_id"] == "calculus"
            minted_card_ids = list(mint_data["minted_ids"])

            srs_cards = client.get("/api/srs/cards?factory_id=calculus").json()["cards"]
            srs_by_id = {c["id"]: c for c in srs_cards}
            for cid in minted_card_ids:
                assert cid in srs_by_id
                assert srs_by_id[cid]["card_type"] == "deepdive"

            # 2. SSRF protection rejects private/loopback URLs
            ssrf_res = client.post(
                f"/api/factories/deepdive/dossiers/{did}/extract-url",
                json={"url": "http://127.0.0.1/internal-secret"},
            )
            assert ssrf_res.status_code == 400

            # 3. Mocked clean URL extraction succeeds
            monkeypatch.setattr(
                "app.factories.deepdive.router.extract_text_from_url",
                lambda url: {
                    "url": url,
                    "title": "Prime Zero Spacing Paper",
                    "text": "Montgomery pair correlation matches GUE eigenvalues cleanly.",
                    "word_count": 7,
                    "domain": "arxiv.org",
                },
            )
            ok_url = client.post(
                f"/api/factories/deepdive/dossiers/{did}/extract-url",
                json={"url": "https://arxiv.org/abs/2401.00001"},
            )
            assert ok_url.status_code == 200
            assert ok_url.json()["title"] == "Prime Zero Spacing Paper"
            assert ok_url.json()["domain"] == "arxiv.org"

            # 4. Error handling on missing dossier or bad factory
            assert client.post("/api/factories/deepdive/dossiers/999999/mint-srs", json={"factory_id": "calculus"}).status_code == 400
            assert client.post(f"/api/factories/deepdive/dossiers/{did}/mint-srs", json={"factory_id": "unknown-studio"}).status_code == 400
            assert client.post("/api/factories/deepdive/dossiers/999999/extract-url", json={"url": "https://arxiv.org/abs/1"}).status_code == 404
        finally:
            if minted_card_ids:
                db = SessionLocal()
                try:
                    for card in db.query(SrsCard).filter(SrsCard.id.in_(minted_card_ids)).all():
                        db.delete(card)
                    db.commit()
                finally:
                    db.close()
