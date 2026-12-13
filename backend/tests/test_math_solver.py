from fastapi.testclient import TestClient

from app.core import ai_engine
from app.core.ai_engine import AiUnavailableError
from app.core.math_solver import analyze_formula
from app.main import app


def test_multivariate_function_rule_steps_and_no_external_urls():
    res = analyze_formula("L(x,y) = 0.05 x^2 + 5 y^2", values={"x": 2, "y": 1})
    assert res["parsed"] is True
    assert res["kind"] == "function_def"
    assert res["variables"] == ["x", "y"]
    assert res["factored"] is None
    assert "symbolab_url" not in res
    assert "wolfram_url" not in res
    assert "wolfram_query" not in res
    assert {"variable": "x", "label": "∂L/∂x", "expr": "0.1*x"} in res["derivatives"]
    assert {"variable": "y", "label": "∂L/∂y", "expr": "10*y"} in res["derivatives"]
    assert res["solutions"] == ["Critical (x = 0, y = 0)"]
    assert res["evaluated"] == {"exact": "5.2", "numeric": "5.2"}

    rules = [rs["rule"] for rs in res["rule_steps"]]
    assert "Sum / Difference Rule" in rules
    assert any("Power Rule" in r for r in rules)
    assert any("Critical Point" in r for r in rules)


def test_linear_and_quadratic_equation_rule_steps():
    lin = analyze_formula("2x + 5 = 17")
    assert lin["parsed"] is True
    assert lin["kind"] == "equation"
    assert lin["solutions"] == ["x = 6"]
    lin_rules = [rs["rule"] for rs in lin["rule_steps"]]
    assert "Isolate Variable Term" in lin_rules
    assert "Divide Both Sides" in lin_rules

    quad = analyze_formula("x² - 5x + 6 = 0")
    assert quad["parsed"] is True
    assert quad["solutions"] == ["x = 2", "x = 3"]
    quad_rules = [rs["rule"] for rs in quad["rule_steps"]]
    assert "Factor Quadratic" in quad_rules
    assert "Quadratic Formula" in quad_rules


def test_multivariable_equation_rearrange_and_eval():
    res = analyze_formula("F = m * a", values={"m": 4, "a": 3}, solve_for="a")
    assert res["parsed"] is True
    assert res["kind"] == "equation"
    assert res["solutions"] == ["a = F/m"]
    assert res["evaluated"] == {"exact": "12", "numeric": "12"}
    assert any(rs["rule"] == "Symbolic Isolation" for rs in res["rule_steps"])


def test_calculus_expression_diff_and_integral_rules():
    res = analyze_formula("x^3 - 3x")
    assert res["parsed"] is True
    assert res["kind"] == "expression"
    assert res["derivatives"] == [{"variable": "x", "label": "d/dx", "expr": "3*x^2 - 3"}]
    assert res["integral"] == "x^4/4 - 3*x^2/2 + C"
    rules = [rs["rule"] for rs in res["rule_steps"]]
    assert any("Integral" in r for r in rules)


def test_conceptual_notation_graceful_fallback():
    res = analyze_formula("P(A|B) = P(B|A)P(A)/P(B)")
    assert res["parsed"] is False
    assert res["kind"] == "symbolic_only"
    assert res["rule_steps"] == []


def test_math_analyze_and_local_narrate_endpoints(monkeypatch):
    client = TestClient(app)

    resp = client.post("/api/math/analyze", json={"formula": "L(x,y) = 0.05 x^2 + 5 y^2", "values": {"x": 2, "y": 1}})
    assert resp.status_code == 200
    body = resp.json()
    assert body["parsed"] is True
    assert body["evaluated"]["numeric"] == "5.2"
    assert "symbolab_url" not in body
    assert len(body["rule_steps"]) >= 4

    too_long = client.post("/api/math/analyze", json={"formula": "x+" * 130})
    assert too_long.status_code == 422

    # 1. Verify /api/math/narrate prioritizes local Ollama even when provider_mode is gemini
    def fake_ollama(ollama_url, model, system_prompt, user_prompt, **kwargs):
        assert "0.1*x" in user_prompt
        return "1. **Split terms**: Differentiate `0.05*x^2` and `5*y^2` separately.", f"ollama/{model}"

    monkeypatch.setattr(ai_engine, "_call_ollama_chat", fake_ollama)
    nar = client.post("/api/math/narrate", json={"formula": "L(x,y) = 0.05 x^2 + 5 y^2", "factory_id": "ml", "prefer_local": True})
    assert nar.status_code == 200
    nb = nar.json()
    assert nb["used_local"] is True
    assert nb["verified_by_sympy"] is True
    assert nb["model_used"].startswith("ollama/")
    assert "0.05*x^2" in nb["narration"]

    # 2. Verify graceful fallback to sympy-local when both Ollama & Gemini are unavailable
    def fail_ollama(*args, **kwargs):
        raise AiUnavailableError("offline")

    def fail_generate(*args, **kwargs):
        raise AiUnavailableError("no cloud key")

    monkeypatch.setattr(ai_engine, "_call_ollama_chat", fail_ollama)
    monkeypatch.setattr(ai_engine, "generate_text", fail_generate)
    nar_fb = client.post("/api/math/narrate", json={"formula": "2x + 5 = 17", "prefer_local": True})
    assert nar_fb.status_code == 200
    fb = nar_fb.json()
    assert fb["model_used"] == "sympy-local"
    assert fb["used_local"] is True
    assert fb["verified_by_sympy"] is True
    assert "Isolate Variable Term" in fb["narration"]
