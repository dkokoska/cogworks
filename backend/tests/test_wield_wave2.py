from fastapi.testclient import TestClient

from app.main import app


def test_decision_forge_cases_ev_and_playbook():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] in ("2.2.0", "2.3.0", "2.4.0", "2.5.0", "2.6.0")
        assert len(suite["factories"]) >= 30

        res = client.get("/api/factories/decision/cases")
        assert res.status_code == 200
        cases = res.json()["cases"]
        assert any(c["slug"] == "structured-gap-year-before-college" and c["is_builtin"] for c in cases)

        ev = client.post(
            "/api/factories/decision/analyze/ev",
            json={"prior_pct": 60, "evidence_lr": 2.0, "regret_weight": 0.35, "reversible": True},
        )
        assert ev.status_code == 200
        ev_data = ev.json()
        assert ev_data["posterior_pct"] == 75.0
        assert ev_data["expected_value"] == 32.5

        forged = client.post(
            "/api/factories/decision/cases/forge",
            json={
                "title": "Should We Keep Investing in a Slow Legacy Tool?",
                "case_type": "decision",
                "proposed_action": "Rewrite cleanly",
                "context_text": "We have already spent 2 years building it and everyone assumes quitting wastes that work.",
            },
        )
        assert forged.status_code == 200
        created = forged.json()
        assert "steelman" in created and "for_case" in created["steelman"]
        assert len(created["biases"]) >= 1

        pb = client.get("/api/factories/decision/playbook")
        assert pb.status_code == 200
        assert "<!doctype html>" in pb.text.lower()

        assert client.delete(f"/api/factories/decision/cases/{created['id']}").status_code == 200


def test_mathlab_1d_2d_plot_and_worksheets():
    with TestClient(app) as client:
        presets = client.get("/api/factories/mathlab/presets")
        assert presets.status_code == 200
        assert len(presets.json()["presets"]) == 6

        # 2D Contour + Gradient Field
        plot2d = client.post(
            "/api/factories/mathlab/plot",
            json={"formula": "L(x, y) = 0.05 x^2 + 5 y^2", "x_min": -8, "x_max": 8, "y_min": -3, "y_max": 3},
        )
        assert plot2d.status_code == 200
        d2 = plot2d.json()
        assert d2["analysis"]["parsed"] is True
        assert d2["plot"]["mode"] == "2d"
        assert d2["plot"]["var_x"] == "x"
        assert d2["plot"]["var_y"] == "y"
        assert len(d2["plot"]["z_grid"]) == 34
        assert len(d2["plot"]["vectors"]) == 64

        # 1D Curve + Derivative + Extrema
        plot1d = client.post(
            "/api/factories/mathlab/plot",
            json={"formula": "f(x) = x^3 - 3x", "x_min": -3, "x_max": 3},
        )
        assert plot1d.status_code == 200
        d1 = plot1d.json()
        assert d1["plot"]["mode"] == "1d"
        assert len(d1["plot"]["points"]) >= 100
        assert len(d1["plot"]["extrema"]) == 2
        assert len(d1["plot"]["roots"]) == 3

        # Save, list & delete worksheet
        ws = client.post(
            "/api/factories/mathlab/worksheets",
            json={"title": "Canyon Test", "formula": "L(x, y) = 0.05 x^2 + 5 y^2"},
        )
        assert ws.status_code == 200
        ws_id = ws.json()["id"]
        assert any(w["id"] == ws_id for w in client.get("/api/factories/mathlab/worksheets").json()["worksheets"])

        pb = client.get("/api/factories/mathlab/playbook")
        assert pb.status_code == 200
        assert "<!doctype html>" in pb.text.lower()

        assert client.delete(f"/api/factories/mathlab/worksheets/{ws_id}").status_code == 200


def test_distiller_to_decision_forge_handoff():
    with TestClient(app) as client:
        distilled = client.post(
            "/api/factories/distiller/distill",
            json={
                "title": "Sunk Cost Trap in Legacy Code",
                "source_text": "We already spent 2 years building this legacy pipeline so everyone assumes we can never switch.",
                "target_factory_id": "economics",
            },
        )
        assert distilled.status_code == 200
        brief_id = distilled.json()["id"]

        handoff = client.post(f"/api/factories/distiller/briefs/{brief_id}/send-decision")
        assert handoff.status_code == 200
        hdata = handoff.json()
        assert hdata["case_slug"].startswith("audit-sunk-cost-trap")

        assert client.delete(f"/api/factories/decision/cases/{hdata['case_id']}").status_code == 200
        assert client.delete(f"/api/factories/distiller/briefs/{brief_id}").status_code == 200
