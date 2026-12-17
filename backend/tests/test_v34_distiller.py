from __future__ import annotations

import socket

from fastapi.testclient import TestClient

from app.core.models import CodexNote, SrsCard
from app.database import SessionLocal
from app.factories.deepdive.models import DeepDiveDossier
from app.factories.distiller import service as distiller_service
from app.factories.scoop.models import ScoopStory
from app.main import app


def test_distiller_lenses_and_expanded_49_studio_autodetect():
    with TestClient(app) as client:
        cases = [
            (
                "Eyring kinetics with partition function and Franck-Condon barrier transitions.",
                "pchem",
                "exam_prep",
            ),
            (
                "Crystal field splitting, Jahn-Teller distortion, and 18-electron organometallic Suzuki catalysis.",
                "inorg",
                "research_paper",
            ),
            (
                "Van Deemter plate height in UHPLC paired with cyclic voltammetry Randles-Sevcik plots.",
                "analyt",
                "study_guide",
            ),
            (
                "Prime editing CRISPR pegRNA avoids Cas9 breaks on SDS-PAGE and Western blot assays.",
                "molbio",
                "executive_brief",
            ),
            (
                "Epidemiology Kaplan-Meier survival alongside social determinants and confounder odds ratio.",
                "socpub",
                "study_guide",
            ),
            (
                "Raft consensus tolerates partitioning under CAP theorem with bounded tail latency and sharding.",
                "distsys",
                "research_paper",
            ),
            (
                "Evaluating ROIC compounding, free cash flow durability, Form 4 insider buying, and moat.",
                "finlit",
                "executive_brief",
            ),
        ]

        created_ids: list[int] = []
        try:
            for sample_text, expected_fid, lens in cases:
                res = client.post(
                    "/api/factories/distiller/distill",
                    json={
                        "title": f"Auto-Detect {expected_fid}",
                        "source_text": sample_text,
                        "target_factory_id": "",
                        "lens": lens,
                    },
                )
                assert res.status_code == 200
                data = res.json()
                created_ids.append(data["id"])
                assert data["target_factory_id"] == expected_fid
                assert data["lens"] == lens
        finally:
            for bid in created_ids:
                client.delete(f"/api/factories/distiller/briefs/{bid}")


def test_distiller_patch_flashcards_and_mint_edited_card():
    with TestClient(app) as client:
        created = client.post(
            "/api/factories/distiller/distill",
            json={
                "title": "Markov Blanket Intuition",
                "source_text": "A Markov blanket isolates a node conditionally from the rest of a Bayesian network. Parents, children, and co-parents form its boundary.",
                "target_factory_id": "probstats",
                "lens": "study_guide",
            },
        )
        assert created.status_code == 200
        brief = created.json()
        brief_id = brief["id"]

        patched = client.patch(
            f"/api/factories/distiller/briefs/{brief_id}",
            json={
                "flashcards": [
                    {
                        "topic": "Markov Blanket",
                        "front": "Which nodes belong to a node's Markov blanket?",
                        "back": "Its parents, its children, and its children's other parents (co-parents).",
                        "hint": "Remember moralization!",
                        "formula_or_smiles": "",
                        "minted": False,
                    }
                ]
            },
        )
        assert patched.status_code == 200
        assert patched.json()["flashcards"][0]["front"] == "Which nodes belong to a node's Markov blanket?"

        minted = client.post(
            f"/api/factories/distiller/briefs/{brief_id}/mint-srs",
            json={"factory_id": "probstats", "card_indices": [0]},
        )
        assert minted.status_code == 200
        mdata = minted.json()
        assert mdata["minted_now"] == 1
        assert len(mdata["minted_ids"]) == 1

        try:
            with SessionLocal() as db:
                card = db.get(SrsCard, mdata["minted_ids"][0])
                assert card is not None
                assert "co-parents" in card.back
                db.delete(card)
                db.commit()
        finally:
            client.delete(f"/api/factories/distiller/briefs/{brief_id}")


def test_distiller_extract_url_ssrf_and_clean_html(monkeypatch):
    with TestClient(app) as client:
        # Block localhost & private IP SSRF targets
        for bad_url in ("http://127.0.0.1/secret", "http://localhost:8050/api/suite/info"):
            bad = client.post("/api/factories/distiller/extract-url", json={"url": bad_url})
            assert bad.status_code == 400

        # Mock DNS + HTTP response for isolated synthetic HTML check
        monkeypatch.setattr(
            socket,
            "getaddrinfo",
            lambda host, port, *args, **kwargs: [(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("93.184.216.34", port))],
        )

        class FakeResp:
            status_code = 200
            headers = {"Content-Type": "text/html; charset=utf-8"}

            def iter_content(self, chunk_size: int = 16384):
                html = (
                    "<html><head><title>Van Deemter Plate Height</title>"
                    "<style>body{color:red}</style><script>alert('xss')</script></head>"
                    "<body><nav>Home Menu</nav><article><h1>Plate Height</h1>"
                    "<p>UHPLC reduces the eddy and mass-transfer terms cleanly.</p></article></body></html>"
                )
                yield html.encode("utf-8")

        monkeypatch.setattr(distiller_service.requests, "get", lambda *a, **kw: FakeResp())

        ok = client.post("/api/factories/distiller/extract-url", json={"url": "https://example.org/uhplc"})
        assert ok.status_code == 200
        payload = ok.json()
        assert payload["title"] == "Van Deemter Plate Height"
        assert payload["source_label"] == "example.org"
        assert "UHPLC reduces the eddy" in payload["text"]
        assert "alert('xss')" not in payload["text"]
        assert "Home Menu" not in payload["text"]


def test_distiller_cross_studio_codex_deepdive_new_and_scoop():
    with TestClient(app) as client:
        distilled = client.post(
            "/api/factories/distiller/distill",
            json={
                "title": "Surface Acoustic Waves & Phonons",
                "source_text": "Rayleigh waves confine vibrational energy near a crystal surface, enabling compact RF filters and microfluidic sorting.",
                "target_factory_id": "pchem",
                "lens": "research_paper",
            },
        )
        assert distilled.status_code == 200
        brief_id = distilled.json()["id"]

        codex_note_id = None
        created_dossier_id = None
        created_story_id = None
        try:
            # 1) Codex normalization of "ch-0" -> "pchem-ch-0"
            codex_default = client.post(
                f"/api/factories/distiller/briefs/{brief_id}/send-codex",
                json={"factory_id": "pchem", "chapter_id": "ch-0"},
            )
            assert codex_default.status_code == 200
            cdata = codex_default.json()
            codex_note_id = cdata["codex_note_id"]
            assert cdata["chapter_id"] == "pchem-ch-0"
            assert cdata["brief"]["sent_to_codex_chapter"] == "pchem-ch-0"

            # 2) Explicit Codex chapter
            codex_explicit = client.post(
                f"/api/factories/distiller/briefs/{brief_id}/send-codex",
                json={"factory_id": "pchem", "chapter_id": "pchem-ch-2"},
            )
            assert codex_explicit.status_code == 200
            assert codex_explicit.json()["chapter_id"] == "pchem-ch-2"
            client.delete(f"/api/codex/notes/{codex_explicit.json()['codex_note_id']}")

            # 3) Deep Dive create_new=True
            dd_res = client.post(
                f"/api/factories/distiller/briefs/{brief_id}/send-deepdive",
                json={"create_new": True, "new_topic": "Acoustic Lattice Waveguides"},
            )
            assert dd_res.status_code == 200
            dd_data = dd_res.json()
            created_dossier_id = dd_data["dossier_id"]
            assert dd_data["created_new"] is True
            assert "acoustic-lattice-waveguides" in dd_data["dossier_slug"]
            assert dd_data["brief"]["sent_to_deepdive_slug"] == dd_data["dossier_slug"]

            # 4) Send to Scoop
            scoop_res = client.post(
                f"/api/factories/distiller/briefs/{brief_id}/send-scoop",
                json={},
            )
            assert scoop_res.status_code == 200
            sdata = scoop_res.json()
            created_story_id = sdata["story_id"]
            assert sdata["headline"] == "Surface Acoustic Waves & Phonons"
            assert sdata["brief"]["sent_to_scoop_issue_id"] == sdata["issue_id"]
        finally:
            if codex_note_id:
                with SessionLocal() as db:
                    note = db.get(CodexNote, codex_note_id)
                    if note:
                        db.delete(note)
                        db.commit()
            if created_dossier_id:
                client.delete(f"/api/factories/deepdive/dossiers/{created_dossier_id}")
            if created_story_id:
                with SessionLocal() as db:
                    st = db.get(ScoopStory, created_story_id)
                    if st:
                        db.delete(st)
                        db.commit()
            client.delete(f"/api/factories/distiller/briefs/{brief_id}")
