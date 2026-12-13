"""Verification suite for Global Philosophy factory (curriculum, equilibrium, epistemology, veil/mind, quiz, playbook)."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app


def _version_tuple(version_str: str) -> tuple[int, ...]:
    return tuple(int(part) for part in version_str.split("."))


def test_philosophy_curriculum_and_suite_parity():
    with TestClient(app) as client:
        suite_res = client.get("/api/suite/info")
        assert suite_res.status_code == 200
        suite = suite_res.json()
        assert _version_tuple(suite["suite"]["version"]) >= (2, 7, 0)
        phil = next((f for f in suite["factories"] if f["id"] == "philosophy"), None)
        assert phil is not None
        assert phil["icon"] == "scroll"
        assert phil["metrics"]["total_cards"] == 24

        curr_res = client.get("/api/factories/philosophy/curriculum")
        assert curr_res.status_code == 200
        curr = curr_res.json()
        assert len(curr["units"]) == 7
        assert len(curr["labs"]) == 7
        assert sum(len(lab["steps"]) for lab in curr["labs"]) == 21
        assert len(curr["lineage_nodes"]) == 20
        assert len(curr["thinkers"]) == 18
        assert len(curr["library"]) == 16
        assert len(curr["open_problems"]) == 8
        assert len(curr["thought_experiments"]) == 8
        assert len(curr["quiz_questions"]) == 10
        assert len(curr["rubric_challenges"]) == 6
        assert len(curr["glossary"]) == 18


def test_philosophy_engines_quiz_and_playbook():
    with TestClient(app) as client:
        eq_res = client.post(
            "/api/factories/philosophy/analyze/equilibrium",
            json={
                "choices": {
                    "trolley_switch": "pull_switch",
                    "transplant_surgeon": "refuse_harvest",
                    "experience_machine": "stay_unplugged",
                    "ship_of_theseus": "no_deep_self",
                    "newcomb_box": "one_box",
                    "marys_room": "new_qualia_fact",
                    "chinese_room": "system_understands",
                    "zhuangs_butterfly": "cogito_foundation",
                }
            },
        )
        assert eq_res.status_code == 200
        eq = eq_res.json()
        assert len(eq["schools"]) == 8
        assert eq["tension_count"] >= 3
        tension_ids = {t["id"] for t in eq["tensions"]}
        assert "deontological_means_split" in tension_ids
        assert "qualia_vs_functionalism" in tension_ids

        web_res = client.post(
            "/api/factories/philosophy/analyze/epistemology",
            json={
                "mode": "trilemma_web",
                "architecture": "foundationalism",
                "shock_node_id": "sense_data",
                "skeptic_pressure": 80.0,
            },
        )
        assert web_res.status_code == 200
        web = web_res.json()
        assert len(web["nodes"]) == 7
        shocked = next(n for n in web["nodes"] if n["id"] == "sense_data")
        assert shocked["after_conf"] < shocked["before_conf"]

        shift_res = client.post(
            "/api/factories/philosophy/analyze/epistemology",
            json={
                "mode": "science_shift",
                "anomaly_rate": 50.0,
                "paradigm_inertia": 65.0,
                "prior_confidence": 80.0,
                "likelihood_ratio": 0.45,
            },
        )
        assert shift_res.status_code == 200
        shift = shift_res.json()
        assert len(shift["epochs"]) == 20
        assert shift["popper_falsified_epoch"] is not None

        veil_res = client.post(
            "/api/factories/philosophy/analyze/contract-mind",
            json={
                "mode": "veil",
                "inequality_spread": 75.0,
                "risk_aversion": 85.0,
                "luck_weight": 75.0,
                "tax_redistribution": 35.0,
                "growth_penalty": 20.0,
            },
        )
        assert veil_res.status_code == 200
        veil = veil_res.json()
        assert len(veil["contracts"]) == 3
        assert len(veil["quintile_labels"]) == 5
        assert veil["winner"]["id"] == "rawls_maximin"

        mind_res = client.post(
            "/api/factories/philosophy/analyze/contract-mind",
            json={
                "mode": "mind_freewill",
                "physical_determinism": 80.0,
                "substrate_independence": 85.0,
                "qualia_irreducibility": 40.0,
                "self_continuity": 30.0,
            },
        )
        assert mind_res.status_code == 200
        mind = mind_res.json()
        assert len(mind["theories"]) == 6
        assert any(e["id"] == "frontier_llm_agent" for e in mind["entities"])

        quiz_res = client.post(
            "/api/factories/philosophy/quiz/check",
            json={"question_id": "phil-q1", "selected_index": 1},
        )
        assert quiz_res.status_code == 200
        assert quiz_res.json()["correct"] is True

        pb_res = client.get("/api/suite/factories/philosophy/playbook")
        assert pb_res.status_code == 200
        assert "Global Philosophy" in pb_res.text
