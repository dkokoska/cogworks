"""Tests for CogWorks v2.3.0: Target Deep Dive Flagship Expansion & Feynman Teach-Back Studio."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app


def test_suite_version_and_deepdive_four_flagships():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert tuple(int(p) for p in suite["suite"]["version"].split(".")) >= (2, 3, 0)
        assert len(suite["factories"]) >= 31
        feynman_spec = next(f for f in suite["factories"] if f["id"] == "feynman")
        deepdive_spec = next(f for f in suite["factories"] if f["id"] == "deepdive")
        assert feynman_spec["wing"] == "forge"
        assert feynman_spec["status"] == "active"
        assert deepdive_spec["wing"] == "missions"
        assert deepdive_spec["status"] == "active"

        res = client.get("/api/factories/deepdive/dossiers")
        assert res.status_code == 200
        dossiers = res.json()["dossiers"]
        slugs = {d["slug"]: d for d in dossiers}
        for slug, expected_vis in (
            ("riemann-hypothesis", "riemann"),
            ("p-vs-np", "p-vs-np"),
            ("protein-folding", "protein-folding"),
            ("quantum-error-correction", "quantum-shor"),
        ):
            assert slug in slugs
            assert slugs[slug]["is_builtin"] is True
            assert slugs[slug]["visualizer_kind"] == expected_vis
            assert len(slugs[slug]["lore_links"]) >= 3

        # Domain-matched custom topic: CRISPR Base Editing -> Bio Lore links
        bio = client.post(
            "/api/factories/deepdive/dossiers/generate",
            json={"topic": "CRISPR Base Editing", "focus": "Deaminase precision without double-strand breaks"},
        )
        assert bio.status_code == 200
        bio_data = bio.json()
        bio_fids = {lk["factory_id"] for lk in bio_data["lore_links"]}
        assert bool(bio_fids & {"biochem", "cellbio", "orgo"})
        assert client.delete(f"/api/factories/deepdive/dossiers/{bio_data['id']}").status_code == 200

        # Domain-matched custom topic: Mechanistic Interpretability -> AI Lore links
        ai_dd = client.post(
            "/api/factories/deepdive/dossiers/generate",
            json={"topic": "Mechanistic Interpretability", "focus": "Sparse autoencoders in transformer models"},
        )
        assert ai_dd.status_code == 200
        ai_data = ai_dd.json()
        ai_fids = {lk["factory_id"] for lk in ai_data["lore_links"]}
        assert bool(ai_fids & {"llm", "ml", "linalg"})
        assert client.delete(f"/api/factories/deepdive/dossiers/{ai_data['id']}").status_code == 200

        pb = client.get("/api/factories/deepdive/playbook")
        assert pb.status_code == 200
        assert "P vs NP" in pb.text
        assert "Protein Folding" in pb.text
        assert "Quantum Error Correction" in pb.text


def test_feynman_teachback_audit_revisions_and_playbook():
    with TestClient(app) as client:
        meta = client.get("/api/factories/feynman/meta")
        assert meta.status_code == 200
        meta_data = meta.json()
        assert len(meta_data["personas"]) == 4
        assert len(meta_data["concept_prompts"]) == 18

        sessions = client.get("/api/factories/feynman/sessions")
        assert sessions.status_code == 200
        starter_list = sessions.json()["sessions"]
        assert any(s["slug"] == "gradient-descent-canyon-kid" and s["is_builtin"] for s in starter_list)

        # Pass #1 with deliberate hand-waving phrases
        pass1 = client.post(
            "/api/factories/feynman/audit",
            json={
                "concept_title": "Why Quantum Tunneling Passes Walls",
                "audience_persona": "curious_kid",
                "source_factory_id": "quantum",
                "explanation": (
                    "Imagine a tiny particle as a ripple on a pond hitting a wall. It basically hits the barrier "
                    "and obviously somehow leaks through as an exponential tail instead of stopping dead."
                ),
            },
        )
        assert pass1.status_code == 200
        s1 = pass1.json()
        assert s1["revision_count"] == 1
        audit1 = s1["audit"]
        assert "grade" not in str(audit1).lower()
        assert len(audit1["what_landed"]) >= 1
        assert len(audit1["hand_waving"]) >= 2
        assert len(audit1["hidden_assumptions"]) >= 1
        assert len(audit1["follow_up_questions"]) >= 2
        assert any(j["factory_id"] == "quantum" for j in audit1["lore_jumps"])

        # Pass #2 revision on the same session
        pass2 = client.post(
            "/api/factories/feynman/audit",
            json={
                "session_id": s1["id"],
                "concept_title": "Why Quantum Tunneling Passes Walls",
                "audience_persona": "skeptical_engineer",
                "source_factory_id": "quantum",
                "explanation": (
                    "Think of a particle not as a marble, but as a wave with amplitude. When the wave hits a thin energy wall, "
                    "the wave equation forces its height to shrink exponentially inside the wall instead of snapping cleanly to zero. "
                    "Because the wall is thin enough that the wave amplitude on the far side stays non-zero, squaring that amplitude "
                    "gives a measurable chance of finding the particle beyond the barrier."
                ),
            },
        )
        assert pass2.status_code == 200
        s2 = pass2.json()
        assert s2["id"] == s1["id"]
        assert s2["revision_count"] == 2
        assert len(s2["history"]) == 2
        assert s2["audience_persona"] == "skeptical_engineer"

        pb = client.get("/api/factories/feynman/playbook")
        assert pb.status_code == 200
        assert "<!doctype html>" in pb.text.lower()

        assert client.delete(f"/api/factories/feynman/sessions/{s1['id']}").status_code == 200
