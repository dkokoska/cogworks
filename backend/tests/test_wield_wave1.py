from fastapi.testclient import TestClient

from app.main import app


def test_deepdive_riemann_visualizer_and_custom_dossier():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] in ("2.1.0", "2.2.0", "2.3.0", "2.4.0", "2.5.0", "2.6.0")
        assert len(suite["factories"]) >= 28

        res = client.get("/api/factories/deepdive/dossiers")
        assert res.status_code == 200
        dossiers = res.json()["dossiers"]
        assert any(d["slug"] == "riemann-hypothesis" and d["has_riemann_lab"] for d in dossiers)

        # Critical line at sigma = 0.50 hits exact zero at gamma_1 ~ 14.1347
        on_line = client.post("/api/factories/deepdive/riemann/zeta", json={"t_min": 0, "t_max": 50, "sigma": 0.5, "samples": 120})
        assert on_line.status_code == 200
        on_data = on_line.json()
        assert on_data["on_critical_line"] is True
        assert on_data["zero_count"] >= 9
        assert on_data["first_zero_magnitude"] < 0.01

        # Off-line sigma = 0.75 lifts strictly above zero (|~zeta(0.75 + 14.1347i)| ~ 0.1795)
        off_line = client.post("/api/factories/deepdive/riemann/zeta", json={"t_min": 0, "t_max": 50, "sigma": 0.75, "samples": 120})
        assert off_line.status_code == 200
        assert off_line.json()["first_zero_magnitude"] > 0.1

        # Prime staircase pi(100) == 25
        primes = client.post("/api/factories/deepdive/riemann/primes", json={"x_max": 100, "num_zeros": 15})
        assert primes.status_code == 200
        pdata = primes.json()
        assert pdata["prime_count"] == 25
        assert len(pdata["series"]) >= 40

        # Launch a new custom target dossier + distill a note into it + delete custom dossier
        gen = client.post(
            "/api/factories/deepdive/dossiers/generate",
            json={"topic": "Superconductor Room-Temp Physics", "focus": "Electron pairing intuition"},
        )
        assert gen.status_code == 200
        created = gen.json()
        assert created["title"] == "Superconductor Room-Temp Physics"

        distilled = client.post(
            f"/api/factories/deepdive/dossiers/{created['id']}/distill",
            json={"source_text": "Cooper pairs form bound bosonic states below critical temperature Tc.", "source_label": "arXiv Note"},
        )
        assert distilled.status_code == 200
        assert len(distilled.json()["notes"]) == 1

        pb = client.get("/api/factories/deepdive/playbook")
        assert pb.status_code == 200
        assert "<!doctype html>" in pb.text.lower()

        del_res = client.delete(f"/api/factories/deepdive/dossiers/{created['id']}")
        assert del_res.status_code == 200


def test_distiller_workflow_mint_codex_and_deepdive():
    with TestClient(app) as client:
        sample = (
            "Riemann's explicit formula links the prime counting staircase pi(x) directly to the non-trivial zeros of "
            "zeta(s) along the critical line s = 0.5 + i*t. Each harmonic pair adds an oscillatory correction term "
            "whose amplitude scales like sqrt(x) / ln(x)."
        )
        res = client.post(
            "/api/factories/distiller/distill",
            json={"title": "Riemann Explicit Oscillations", "source_text": sample, "target_factory_id": "calculus"},
        )
        assert res.status_code == 200
        brief = res.json()
        brief_id = brief["id"]
        assert brief["target_factory_id"] == "calculus"
        assert len(brief["flashcards"]) >= 1

        # Mint flashcards to calculus SM-2 deck
        mint = client.post(
            f"/api/factories/distiller/briefs/{brief_id}/mint-srs",
            json={"factory_id": "calculus", "card_indices": [0]},
        )
        assert mint.status_code == 200
        assert mint.json()["minted_now"] == 1
        assert mint.json()["brief"]["minted_count"] == 1

        # Send to Codex Notes
        codex_res = client.post(
            f"/api/factories/distiller/briefs/{brief_id}/send-codex",
            json={"factory_id": "calculus", "chapter_id": "ch-0"},
        )
        assert codex_res.status_code == 200
        assert codex_res.json()["brief"]["sent_to_codex"] is True

        # Send to Target Deep Dive (riemann-hypothesis)
        dd_res = client.post(
            f"/api/factories/distiller/briefs/{brief_id}/send-deepdive",
            json={"dossier_slug": "riemann-hypothesis"},
        )
        assert dd_res.status_code == 200
        assert dd_res.json()["dossier_slug"] == "riemann-hypothesis"

        pb = client.get("/api/factories/distiller/playbook")
        assert pb.status_code == 200
        assert "<!doctype html>" in pb.text.lower()

        # Reset test state cleanly
        assert client.delete(f"/api/factories/distiller/briefs/{brief_id}").status_code == 200
        assert client.delete(f"/api/codex/notes/{codex_res.json()['codex_note_id']}").status_code == 200
