"""Local SymPy symbolic math solver, rule-by-rule stepper, and LaTeX normalizer for CogWorks."""

from __future__ import annotations

import ast
import re
from typing import Any

import sympy as sp
from sympy.parsing.sympy_parser import (
    convert_xor,
    implicit_multiplication_application,
    parse_expr,
    standard_transformations,
    stringify_expr,
)

MAX_FORMULA_LEN = 240
MAX_ATOMS = 25
MAX_OPS = 45

_SUPERSCRIPT_MAP = {
    "⁰": "0",
    "¹": "1",
    "²": "2",
    "³": "3",
    "⁴": "4",
    "⁵": "5",
    "⁶": "6",
    "⁷": "7",
    "⁸": "8",
    "⁹": "9",
    "⁻": "-",
    "⁺": "+",
    "ⁿ": "n",
    "ⁱ": "i",
}

_SUBSCRIPT_MAP = {
    "₀": "0",
    "₁": "1",
    "₂": "2",
    "₃": "3",
    "₄": "4",
    "₅": "5",
    "₆": "6",
    "₇": "7",
    "₈": "8",
    "₉": "9",
    "ₙ": "n",
    "ᵢ": "i",
}

_GREEK_TO_LATEX = {
    "α": r"\alpha",
    "β": r"\beta",
    "γ": r"\gamma",
    "δ": r"\delta",
    "Δ": r"\Delta",
    "ε": r"\epsilon",
    "ζ": r"\zeta",
    "η": r"\eta",
    "θ": r"\theta",
    "Θ": r"\Theta",
    "ι": r"\iota",
    "κ": r"\kappa",
    "λ": r"\lambda",
    "Λ": r"\Lambda",
    "μ": r"\mu",
    "ν": r"\nu",
    "ξ": r"\xi",
    "π": r"\pi",
    "Π": r"\Pi",
    "ρ": r"\rho",
    "σ": r"\sigma",
    "Σ": r"\Sigma",
    "τ": r"\tau",
    "φ": r"\phi",
    "Φ": r"\Phi",
    "χ": r"\chi",
    "ψ": r"\psi",
    "Ψ": r"\Psi",
    "ω": r"\omega",
    "Ω": r"\Omega",
    "ℏ": r"\hbar",
    "∇": r"\nabla",
    "∂": r"\partial",
}

_GREEK_TO_ASCII = {
    "α": "alpha",
    "β": "beta",
    "γ": "gamma",
    "δ": "delta",
    "Δ": "Delta",
    "ε": "epsilon",
    "ζ": "zeta",
    "η": "eta",
    "θ": "theta",
    "Θ": "Theta",
    "ι": "iota",
    "κ": "kappa",
    "λ": "lambda",
    "Λ": "Lambda",
    "μ": "mu",
    "ν": "nu",
    "ξ": "xi",
    "π": "pi",
    "Π": "Pi",
    "ρ": "rho",
    "σ": "sigma",
    "Σ": "Sigma",
    "τ": "tau",
    "φ": "phi",
    "Φ": "Phi",
    "χ": "chi",
    "ψ": "psi",
    "Ψ": "Psi",
    "ω": "omega",
    "Ω": "Omega",
    "ℏ": "hbar",
    "∇": "grad",
    "∂": "d",
}

_FUNC_DEF_RE = re.compile(
    r"^([A-Za-z][A-Za-z0-9_]*)\s*\(\s*([A-Za-z][A-Za-z0-9_]*(?:\s*,\s*[A-Za-z][A-Za-z0-9_]*)*)\s*\)$"
)

_SAFE_TRANSFORMATIONS = standard_transformations + (
    implicit_multiplication_application,
    convert_xor,
)


def _strip_delimiters(raw: str) -> str:
    s = raw.strip()
    for _ in range(3):
        if s.startswith("$$") and s.endswith("$$") and len(s) >= 4:
            s = s[2:-2].strip()
        elif s.startswith("$") and s.endswith("$") and len(s) >= 2:
            s = s[1:-1].strip()
        elif s.startswith("\\(") and s.endswith("\\)") and len(s) >= 4:
            s = s[2:-2].strip()
        elif s.startswith("\\[") and s.endswith("\\]") and len(s) >= 4:
            s = s[2:-2].strip()
        elif s.startswith("`") and s.endswith("`") and len(s) >= 2:
            s = s[1:-1].strip()
        else:
            break
    return s


def _read_braced_group(src: str, start: int) -> tuple[str, int]:
    if start >= len(src) or src[start] != "{":
        return "", start
    depth = 0
    i = start
    while i < len(src):
        if src[i] == "{":
            depth += 1
        elif src[i] == "}":
            depth -= 1
            if depth == 0:
                return src[start + 1 : i], i + 1
        i += 1
    return src[start + 1 :], len(src)


def _replace_unicode_scripts(text: str, mapping: dict[str, str], prefix: str) -> str:
    chars = "".join(re.escape(k) for k in mapping)
    pattern = re.compile(f"[{chars}]+")

    def _sub(match: re.Match[str]) -> str:
        mapped = "".join(mapping[ch] for ch in match.group(0))
        if len(mapped) == 1 and mapped.isalnum():
            return f"{prefix}{mapped}"
        return f"{prefix}{{{mapped}}}"

    return pattern.sub(_sub, text)


def _replace_unicode_sqrt(text: str, wrap_open: str, wrap_close: str) -> str:
    out: list[str] = []
    i = 0
    n = len(text)
    while i < n:
        if text[i] == "√":
            j = i + 1
            while j < n and text[j] == " ":
                j += 1
            if j < n and text[j] == "(":
                depth = 0
                k = j
                while k < n:
                    if text[k] == "(":
                        depth += 1
                    elif text[k] == ")":
                        depth -= 1
                        if depth == 0:
                            inner = text[j + 1 : k]
                            out.append(f"{wrap_open}{inner}{wrap_close}")
                            i = k + 1
                            break
                    k += 1
                else:
                    out.append(r"\sqrt" if wrap_open.startswith("\\") else "sqrt")
                    i += 1
                continue
            m = re.match(r"[A-Za-z0-9_.]+", text[j:])
            if m:
                out.append(f"{wrap_open}{m.group(0)}{wrap_close}")
                i = j + len(m.group(0))
                continue
        out.append(text[i])
        i += 1
    return "".join(out)


def _replace_latex_frac_and_sqrt(text: str) -> str:
    s = text
    for _ in range(8):
        changed = False
        idx = s.find("\\frac")
        if idx >= 0:
            c1 = idx + 5
            while c1 < len(s) and s[c1] == " ":
                c1 += 1
            if c1 < len(s) and s[c1] == "{":
                num, after1 = _read_braced_group(s, c1)
                c2 = after1
                while c2 < len(s) and s[c2] == " ":
                    c2 += 1
                if c2 < len(s) and s[c2] == "{":
                    den, after2 = _read_braced_group(s, c2)
                    n_wrap = num.strip() if re.fullmatch(r"[A-Za-z0-9_.]+", num.strip()) else f"({num.strip()})"
                    d_wrap = den.strip() if re.fullmatch(r"[A-Za-z0-9_.]+", den.strip()) else f"({den.strip()})"
                    s = s[:idx] + f"({n_wrap}/{d_wrap})" + s[after2:]
                    changed = True

        sidx = s.find("\\sqrt")
        if sidx >= 0:
            c1 = sidx + 5
            while c1 < len(s) and s[c1] == " ":
                c1 += 1
            if c1 < len(s) and s[c1] == "{":
                inner, after = _read_braced_group(s, c1)
                s = s[:sidx] + f"sqrt({inner})" + s[after:]
                changed = True

        if not changed:
            break
    return s


def normalize_to_latex(raw: str) -> str:
    """Normalize Unicode math or raw inline expressions into clean LaTeX."""
    s = _strip_delimiters(raw)
    s = _replace_unicode_scripts(s, _SUPERSCRIPT_MAP, "^")
    s = _replace_unicode_scripts(s, _SUBSCRIPT_MAP, "_")
    s = _replace_unicode_sqrt(s, r"\sqrt{", "}")

    op_map = {
        "−": "-",
        "×": r" \cdot ",
        "·": r" \cdot ",
        "÷": " / ",
        "≤": r" \le ",
        "≥": r" \ge ",
        "≠": r" \ne ",
        "≈": r" \approx ",
        "∞": r"\infty",
        "∝": r" \propto ",
        "→": r" \to ",
        "←": r" \leftarrow ",
        "↔": r" \leftrightarrow ",
        "⇌": r" \rightleftharpoons ",
        "⇒": r" \implies ",
        "⇔": r" \iff ",
        "±": r" \pm ",
        "∓": r" \mp ",
        "∈": r" \in ",
        "∉": r" \notin ",
    }
    for ch, rep in op_map.items():
        if ch in s:
            s = s.replace(ch, rep)

    for ch, rep in _GREEK_TO_LATEX.items():
        if ch in s:
            s = re.sub(rf"{re.escape(ch)}(?=[A-Za-z0-9])", f"{rep} ", s)
            s = s.replace(ch, rep)

    s = re.sub(r"\s+", " ", s).strip()
    return s


def _preprocess_for_sympy(raw: str) -> str:
    s = _strip_delimiters(raw)
    s = _replace_unicode_scripts(s, _SUPERSCRIPT_MAP, "^")
    s = _replace_unicode_scripts(s, _SUBSCRIPT_MAP, "_")
    s = _replace_unicode_sqrt(s, "sqrt(", ")")
    s = s.replace("−", "-").replace("×", "*").replace("·", "*").replace("÷", "/")
    s = s.replace(r"\left", "").replace(r"\right", "")
    s = s.replace(r"\cdot", "*").replace(r"\times", "*")
    s = re.sub(r"\\(?:text|mathrm|mathbf|mathit|operatorname|boldsymbol)\s*\{([^{}]*)\}", r"\1", s)
    s = _replace_latex_frac_and_sqrt(s)

    for ch, asc in _GREEK_TO_ASCII.items():
        s = s.replace(f"\\{asc}", f" {asc} ")
        s = s.replace(ch, f" {asc} ")
    for cmd, asc in [
        (r"\Delta", "Delta"),
        (r"\Theta", "Theta"),
        (r"\Lambda", "Lambda"),
        (r"\Sigma", "Sigma"),
        (r"\Phi", "Phi"),
        (r"\Psi", "Psi"),
        (r"\Omega", "Omega"),
        (r"\varepsilon", "epsilon"),
        (r"\varphi", "phi"),
    ]:
        s = s.replace(cmd, f" {asc} ")

    s = re.sub(r"\^\{([^{}]+)\}", r"**(\1)", s)
    s = re.sub(r"_\{([A-Za-z0-9]+)\}", r"_\1", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def _has_unsupported_syntax(sympy_str: str) -> bool:
    bad_markers = (
        "\\",
        "{",
        "}",
        "|",
        "<",
        ">",
        "!=",
        ";",
        ":",
        "[",
        "]",
        "...",
        "→",
        "⇒",
        "⇌",
        "≈",
        "∝",
        "±",
        "∈",
        "∑",
        "∫",
        "∏",
        "∞",
    )
    if any(m in sympy_str for m in bad_markers):
        return True
    if sympy_str.count("=") > 1:
        return True
    return False


def _clean_float_expr(expr: sp.Expr) -> sp.Expr:
    def _clean_atom(a: sp.Basic) -> sp.Basic:
        if isinstance(a, sp.Float):
            val = float(a)
            if abs(val - round(val)) < 1e-10:
                return sp.Integer(int(round(val)))
            s_val = f"{val:.10g}"
            return sp.Float(s_val) if "." in s_val or "e" in s_val else sp.Integer(int(s_val))
        return a

    return expr.replace(lambda a: isinstance(a, sp.Float), _clean_atom)


def _format_expr(expr: sp.Expr) -> str:
    cleaned = _clean_float_expr(expr)
    text = str(cleaned)
    text = text.replace("**", "^")
    text = re.sub(r"\s*\*\s*", "*", text)
    text = re.sub(r"(\d+\.\d*?[1-9])0+(?![0-9eE])", r"\1", text)
    text = re.sub(r"(\d+)\.0+(?![0-9eE])", r"\1", text)
    return text


_SAFE_GLOBAL_DICT: dict[str, Any] = {
    "__builtins__": {},
    "Symbol": sp.Symbol,
    "Integer": sp.Integer,
    "Float": sp.Float,
    "Rational": sp.Rational,
    "Function": sp.Function,
    "Mul": sp.Mul,
    "Add": sp.Add,
    "Pow": sp.Pow,
}

_SAFE_EXPR_CHARS_RE = re.compile(r"^[0-9A-Za-z_+\-*/^().,\s]+$")
_FORBIDDEN_IDENTIFIERS = frozenset({
    "import",
    "eval",
    "exec",
    "compile",
    "open",
    "getattr",
    "setattr",
    "delattr",
    "globals",
    "locals",
    "vars",
    "builtins",
    "chr",
    "ord",
    "type",
    "object",
    "breakpoint",
    "input",
    "help",
    "dir",
    "print",
})
_ALLOWED_AST_NODES = (
    ast.Expression,
    ast.BinOp,
    ast.UnaryOp,
    ast.Add,
    ast.Sub,
    ast.Mult,
    ast.Div,
    ast.Pow,
    ast.UAdd,
    ast.USub,
    ast.Name,
    ast.Load,
    ast.Call,
    ast.Constant,
)
_STRING_ARG_FUNCS = frozenset({"Symbol", "Integer", "Float", "Function"})


def _validate_sympy_ast(code: str, allowed_call_names: set[str]) -> None:
    try:
        tree = ast.parse(code, mode="eval")
    except SyntaxError as exc:
        raise ValueError("Unsupported mathematical syntax") from exc

    str_arg_nodes: set[int] = set()
    for node in ast.walk(tree):
        if not isinstance(node, _ALLOWED_AST_NODES):
            raise ValueError(f"Disallowed syntax node: {type(node).__name__}")
        if isinstance(node, ast.Call):
            if not isinstance(node.func, ast.Name) or node.func.id not in allowed_call_names:
                raise ValueError("Disallowed function call in expression")
            if node.keywords:
                raise ValueError("Keyword arguments are not allowed in expressions")
            if node.func.id in _STRING_ARG_FUNCS:
                for arg in node.args:
                    if isinstance(arg, ast.Constant) and isinstance(arg.value, str):
                        str_arg_nodes.add(id(arg))
        elif isinstance(node, ast.Name):
            if node.id.startswith("__") or node.id.lower() in _FORBIDDEN_IDENTIFIERS:
                raise ValueError("Disallowed identifier in expression")

    for node in ast.walk(tree):
        if isinstance(node, ast.Constant):
            if isinstance(node.value, bool):
                raise ValueError("Boolean constants are not allowed in expressions")
            if isinstance(node.value, str):
                if id(node) not in str_arg_nodes:
                    raise ValueError("String literals are not allowed in expressions")
            elif not isinstance(node.value, (int, float)):
                raise ValueError("Unsupported constant in expression")


def _safe_parse(expr_text: str) -> sp.Expr:
    cleaned = (expr_text or "").strip()
    if not cleaned or len(cleaned) > 500:
        raise ValueError("Expression is empty or exceeds maximum length")
    if "__" in cleaned or not _SAFE_EXPR_CHARS_RE.fullmatch(cleaned):
        raise ValueError("Unsupported characters in expression")
    # Reject any '.' that is not part of a numeric decimal literal (blocks attribute access).
    stripped_nums = re.sub(r"\d+\.\d*|\.\d+", "0", cleaned)
    if "." in stripped_nums:
        raise ValueError("Attribute access is not allowed in expressions")

    local_dict: dict[str, Any] = {
        "sin": sp.sin,
        "cos": sp.cos,
        "tan": sp.tan,
        "cot": sp.cot,
        "sec": sp.sec,
        "csc": sp.csc,
        "asin": sp.asin,
        "acos": sp.acos,
        "atan": sp.atan,
        "sinh": sp.sinh,
        "cosh": sp.cosh,
        "tanh": sp.tanh,
        "exp": sp.exp,
        "log": sp.log,
        "ln": sp.log,
        "sqrt": sp.sqrt,
        "Abs": sp.Abs,
        "abs": sp.Abs,
        "pi": sp.pi,
        "E": sp.E,
        "e": sp.E,
    }
    reserved = set(local_dict) | {"and", "or", "not", "in", "is", "lambda", "for", "if", "else"}
    for tok in set(re.findall(r"[A-Za-z_][A-Za-z0-9_]*", cleaned)):
        if tok.lower() in _FORBIDDEN_IDENTIFIERS:
            raise ValueError("Disallowed identifier in expression")
        if tok == "lambda":
            local_dict[tok] = sp.Symbol("lambda")
        elif tok not in reserved:
            local_dict[tok] = sp.Symbol(tok)

    transformed_code = stringify_expr(cleaned, local_dict, _SAFE_GLOBAL_DICT, _SAFE_TRANSFORMATIONS)
    allowed_calls = set(local_dict) | set(_SAFE_GLOBAL_DICT) - {"__builtins__"}
    _validate_sympy_ast(transformed_code, allowed_calls)

    parsed = parse_expr(
        cleaned,
        local_dict=local_dict,
        global_dict=_SAFE_GLOBAL_DICT,
        transformations=_SAFE_TRANSFORMATIONS,
        evaluate=True,
    )
    if not isinstance(parsed, sp.Expr):
        raise ValueError("Expression did not parse to a SymPy Expr")
    if parsed.has(sp.Symbol("__import__")) or len(parsed.atoms()) > MAX_ATOMS or sp.count_ops(parsed) > MAX_OPS:
        raise ValueError("Expression exceeds symbolic complexity limits")
    return parsed


def _derivative_rule_steps(expr: sp.Expr, var: sp.Symbol, label: str) -> list[dict[str, str]]:
    """Decompose d/d(var) into rule-by-rule micro-steps."""
    steps: list[dict[str, str]] = []
    expanded = sp.expand(expr)
    terms = sorted(
        list(sp.Add.make_args(expanded)),
        key=lambda t: (0 if var in t.free_symbols else 1, -len(str(t))),
    )
    if len(terms) > 1:
        sum_expr = " + ".join(_format_expr(t) for t in terms).replace("+ -", "- ")
        steps.append(
            {
                "rule": "Sum / Difference Rule",
                "detail": f"Differentiate each additive term separately with respect to {var.name}.",
                "expression": f"d/d{var.name}({sum_expr})",
            }
        )

    for term in terms[:5]:
        t_str = _format_expr(term)
        d_term = sp.simplify(sp.diff(term, var))
        d_str = _format_expr(d_term)
        if var not in term.free_symbols:
            steps.append(
                {
                    "rule": "Constant Rule",
                    "detail": f"{t_str} is constant with respect to {var.name}, so its derivative vanishes.",
                    "expression": f"d/d{var.name}({t_str}) = 0",
                }
            )
            continue

        const_part, var_part = term.as_independent(var, as_Add=False)
        if var_part == var:
            rule = "Constant Multiple + Power Rule" if const_part != 1 else "Power Rule"
            detail = (
                f"Pull out constant {_format_expr(const_part)}; d/d{var.name}({var.name}) = 1."
                if const_part != 1
                else f"The derivative of {var.name}^1 wrt {var.name} is 1."
            )
            steps.append(
                {
                    "rule": rule,
                    "detail": detail,
                    "expression": f"d/d{var.name}({t_str}) = {d_str}",
                }
            )
        elif var_part.is_Pow and var_part.base == var and var_part.exp.is_Number:
            n_exp = var_part.exp
            inner_d = _format_expr(sp.simplify(sp.diff(var_part, var)))
            if const_part != 1:
                steps.append(
                    {
                        "rule": "Constant Multiple + Power Rule",
                        "detail": (
                            f"Keep coefficient {_format_expr(const_part)} and apply Power Rule "
                            f"(bring down exponent {_format_expr(n_exp)} and subtract 1)."
                        ),
                        "expression": f"{_format_expr(const_part)} · ({inner_d}) = {d_str}",
                    }
                )
            else:
                steps.append(
                    {
                        "rule": "Power Rule",
                        "detail": f"Bring down exponent {_format_expr(n_exp)} and reduce power to {_format_expr(n_exp - 1)}.",
                        "expression": f"d/d{var.name}({t_str}) = {d_str}",
                    }
                )
        elif term.has(sp.sin, sp.cos, sp.tan, sp.exp, sp.log, sp.sqrt):
            steps.append(
                {
                    "rule": "Elementary / Chain Rule",
                    "detail": f"Differentiate outer function and multiply by inner derivative wrt {var.name}.",
                    "expression": f"d/d{var.name}({t_str}) = {d_str}",
                }
            )
        else:
            steps.append(
                {
                    "rule": "Product / Quotient Rule",
                    "detail": f"Apply product or quotient rule to composite term in {var.name}.",
                    "expression": f"d/d{var.name}({t_str}) = {d_str}",
                }
            )

    total_d = _format_expr(sp.simplify(sp.diff(expr, var)))
    if len(terms) > 1:
        steps.append(
            {
                "rule": f"Combine & Simplify ({label})",
                "detail": f"Sum the term derivatives to get the clean {label}.",
                "expression": f"{label} = {total_d}",
            }
        )
    return steps


def _equation_rule_steps(
    lhs_expr: sp.Expr,
    rhs_expr: sp.Expr,
    zero_form: sp.Expr,
    variables: list[sp.Symbol],
    solutions: list[str],
) -> list[dict[str, str]]:
    """Build step-by-step algebraic isolation / quadratic rule steps."""
    steps: list[dict[str, str]] = [
        {
            "rule": "Original Equation",
            "detail": "Begin with the balanced equality between LHS and RHS.",
            "expression": f"{_format_expr(lhs_expr)} = {_format_expr(rhs_expr)}",
        }
    ]
    if len(variables) == 1:
        var = variables[0]
        try:
            poly = sp.Poly(sp.expand(zero_form), var)
            deg = poly.degree()
            if deg == 1:
                a_c, b_c = poly.all_coeffs()
                rhs_iso = sp.simplify(-b_c)
                if b_c != 0:
                    steps.append(
                        {
                            "rule": "Isolate Variable Term",
                            "detail": f"Move constant term to the right-hand side.",
                            "expression": f"{_format_expr(a_c * var)} = {_format_expr(rhs_iso)}",
                        }
                    )
                if a_c != 1:
                    steps.append(
                        {
                            "rule": "Divide Both Sides",
                            "detail": f"Divide both sides by {_format_expr(a_c)} to isolate {var.name}.",
                            "expression": f"{var.name} = {_format_expr(sp.simplify(rhs_iso / a_c))}",
                        }
                    )
                return steps
            if deg == 2:
                a_c, b_c, c_c = poly.all_coeffs()
                steps.append(
                    {
                        "rule": "Standard Form",
                        "detail": "Move all terms to one side in ax² + bx + c = 0 form.",
                        "expression": f"{_format_expr(poly.as_expr())} = 0",
                    }
                )
                fac = sp.factor(poly.as_expr())
                if fac != poly.as_expr():
                    steps.append(
                        {
                            "rule": "Factor Quadratic",
                            "detail": "Factor into binomials and set each factor to zero.",
                            "expression": f"{_format_expr(fac)} = 0",
                        }
                    )
                disc = sp.simplify(b_c**2 - 4 * a_c * c_c)
                steps.append(
                    {
                        "rule": "Quadratic Formula",
                        "detail": f"Discriminant Δ = b² − 4ac = {_format_expr(disc)}; roots are (−b ± √Δ)/(2a).",
                        "expression": ", ".join(solutions) if solutions else f"Δ = {_format_expr(disc)}",
                    }
                )
                return steps
        except Exception:
            pass

        if solutions:
            steps.append(
                {
                    "rule": "Solve Symbolically",
                    "detail": f"Isolate {var.name} from the reduced zero-form equation.",
                    "expression": ", ".join(solutions),
                }
            )
    elif solutions:
        for sol in solutions[:4]:
            target_var = sol.split("=")[0].strip()
            steps.append(
                {
                    "rule": "Symbolic Isolation",
                    "detail": f"Rearrange both sides to solve explicitly for {target_var}.",
                    "expression": sol,
                }
            )
    return steps


def _build_steps(
    kind: str,
    lhs_label: str,
    expr: sp.Expr,
    variables: list[sp.Symbol],
    simplified: sp.Expr,
    derivatives: list[dict[str, str]],
    solutions: list[str],
    solve_target: sp.Symbol | None = None,
) -> list[str]:
    steps: list[str] = []
    if kind == "function_def":
        steps.append(f"Parsed function definition {lhs_label} = {_format_expr(expr)}")
        if simplified != expr:
            steps.append(f"Simplified RHS: {_format_expr(simplified)}")
        if len(derivatives) == 1:
            steps.append(f"First derivative: {derivatives[0]['label']} = {derivatives[0]['expr']}")
        elif len(derivatives) > 1:
            grad_parts = ", ".join(f"{d['label']} = {d['expr']}" for d in derivatives)
            steps.append(f"Compute gradient components: {grad_parts}")
        if solutions:
            steps.append(f"Set derivative(s) to zero -> candidate critical point(s): {'; '.join(solutions)}")
    elif kind == "equation":
        steps.append(f"Rewrite equation in standard zero-form: {_format_expr(expr)} = 0")
        if solve_target is not None and solutions:
            steps.append(f"Isolate {solve_target}: {', '.join(solutions)}")
        elif solutions:
            steps.append(f"Symbolic rearrangement(s): {'; '.join(solutions)}")
    else:
        steps.append(f"Parsed expression: {_format_expr(expr)}")
        if simplified != expr:
            steps.append(f"Simplified form: {_format_expr(simplified)}")
        if derivatives:
            steps.append(f"Derivative wrt {variables[0]}: {derivatives[0]['expr']}")
        if solutions:
            steps.append(f"Root(s) where expression = 0: {', '.join(solutions)}")
    return steps


def _split_top_level_comma(text: str) -> list[str]:
    parts: list[str] = []
    depth = 0
    start = 0
    for idx, ch in enumerate(text):
        if ch in "([{":
            depth += 1
        elif ch in ")]}" and depth > 0:
            depth -= 1
        elif ch == "," and depth == 0:
            parts.append(text[start:idx].strip())
            start = idx + 1
    parts.append(text[start:].strip())
    return [p for p in parts if p]


def _extract_balanced_call(text: str, prefix_re: str) -> tuple[str, str] | None:
    m = re.match(prefix_re, text, flags=re.IGNORECASE)
    if not m:
        return None
    open_idx = m.end() - 1
    if open_idx < 0 or text[open_idx] != "(":
        return None
    depth = 0
    for idx in range(open_idx, len(text)):
        if text[idx] == "(":
            depth += 1
        elif text[idx] == ")":
            depth -= 1
            if depth == 0:
                if idx == len(text) - 1:
                    return m.group(1) if m.lastindex else "", text[open_idx + 1 : idx].strip()
                return None
    return None


def _parse_calculus_op(raw_text: str) -> tuple[str | None, str, str | None]:
    """Recognize explicit diff / d/dx / integrate / ∫ syntax before generic SymPy parsing."""
    s = _strip_delimiters(raw_text)
    if not s:
        return None, s, None

    # d/dx(...) or d/dt(...)
    m_call = _extract_balanced_call(s, r"^d\s*/\s*d([A-Za-z][A-Za-z0-9_]*)\s*\(")
    if m_call:
        var_name, inner = m_call
        return ("diff", inner, var_name) if inner else (None, s, None)

    # d/dx expr (no outer parens, single expression without another '=' or comma)
    m_plain = re.match(r"^d\s*/\s*d([A-Za-z][A-Za-z0-9_]*)\s+(.+)$", s)
    if m_plain and not m_plain.group(2).strip().startswith("("):
        return "diff", m_plain.group(2).strip(), m_plain.group(1)

    # diff(expr[, var]) or derivative(expr[, var])
    m_diff = _extract_balanced_call(s, r"^(?:diff|derivative)\s*\(")
    if m_diff:
        parts = _split_top_level_comma(m_diff[1])
        if len(parts) == 1:
            return "diff", parts[0], None
        if len(parts) == 2 and re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*", parts[1]):
            return "diff", parts[0], parts[1]

    # integrate(expr[, var]) or int(expr[, var])
    m_int = _extract_balanced_call(s, r"^(?:integrate|int)\s*\(")
    if m_int:
        parts = _split_top_level_comma(m_int[1])
        if len(parts) == 1:
            return "integrate", parts[0], None
        if len(parts) == 2 and re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*", parts[1]):
            return "integrate", parts[0], parts[1]

    # Unicode / LaTeX integral: ∫ (expr) dx or ∫ expr dx or \int expr dx
    m_sym_int = re.match(r"^(?:∫|\\int)\s*(.+?)\s*d([A-Za-z][A-Za-z0-9_]*)$", s)
    if m_sym_int:
        inner = m_sym_int.group(1).strip()
        if inner.startswith("(") and inner.endswith(")"):
            depth = 0
            balanced = True
            for i, ch in enumerate(inner):
                if ch == "(":
                    depth += 1
                elif ch == ")":
                    depth -= 1
                    if depth == 0 and i < len(inner) - 1:
                        balanced = False
                        break
            if balanced:
                inner = inner[1:-1].strip()
        if inner:
            return "integrate", inner, m_sym_int.group(2)

    return None, s, None


def _pick_calculus_var(expr: sp.Expr, requested_var: str | None) -> sp.Symbol:
    if requested_var:
        for sym in expr.free_symbols:
            if sym.name == requested_var:
                return sym
        return sp.Symbol(requested_var)
    if expr.free_symbols:
        for preferred in ("x", "t", "u", "theta"):
            match = next((s for s in expr.free_symbols if s.name == preferred), None)
            if match is not None:
                return match
        return sorted(expr.free_symbols, key=lambda s: s.name)[0]
    return sp.Symbol("x")


def _evaluate_expr_values(expr: sp.Expr, values: dict[str, float] | None, eval_vars: list[sp.Symbol]) -> dict[str, str] | None:
    if not values or not eval_vars:
        return None
    subs_map: dict[sp.Symbol, float] = {}
    for sym in eval_vars:
        if sym.name in values:
            subs_map[sym] = float(values[sym.name])
    if not subs_map or len(subs_map) != len(eval_vars):
        return None
    subbed = sp.simplify(expr.subs(subs_map))
    num_val = complex(subbed.evalf())
    numeric_str = (
        f"{num_val.real:.8g}".rstrip(".")
        if abs(num_val.imag) < 1e-10
        else f"{num_val.real:.6g} + {num_val.imag:.6g}i"
    )
    return {"exact": _format_expr(subbed), "numeric": numeric_str}


def analyze_formula(
    raw: str,
    values: dict[str, float] | None = None,
    solve_for: str | None = None,
) -> dict[str, Any]:
    """Analyze a formula using SymPy with rule-by-rule step decomposition."""
    trimmed = raw.strip()
    if not trimmed or len(trimmed) > MAX_FORMULA_LEN:
        raise ValueError(f"Formula must be between 1 and {MAX_FORMULA_LEN} characters.")

    normalized_latex = normalize_to_latex(trimmed)

    base: dict[str, Any] = {
        "raw": trimmed,
        "normalized_latex": normalized_latex,
        "parsed": False,
        "kind": "symbolic_only",
        "lhs": None,
        "variables": [],
        "simplified": None,
        "expanded": None,
        "factored": None,
        "derivatives": [],
        "integral": None,
        "solutions": [],
        "steps": [],
        "rule_steps": [],
        "evaluated": None,
        "error": None,
        "engine": "sympy",
    }

    calc_op, calc_inner, calc_var_name = _parse_calculus_op(trimmed)
    if calc_op in ("diff", "integrate"):
        inner_sympy = _preprocess_for_sympy(calc_inner)
        if _has_unsupported_syntax(inner_sympy):
            base["error"] = "Unsupported inner syntax; enter an expression such as d/dx(sin(x)*x^2) or integrate(x^2, x)."
            return base
        try:
            inner_expr = _safe_parse(inner_sympy)
            target_var = _pick_calculus_var(inner_expr, calc_var_name)
            inner_fmt = _format_expr(inner_expr)

            if calc_op == "diff":
                d_expr = sp.simplify(sp.diff(inner_expr, target_var))
                d2_expr = sp.simplify(sp.diff(d_expr, target_var))
                d_str = _format_expr(d_expr)
                rule_steps = _derivative_rule_steps(inner_expr, target_var, f"d/d{target_var.name}")
                sols: list[str] = []
                if len(d_expr.free_symbols) == 1 and sp.count_ops(d_expr) <= 20:
                    try:
                        for root in sp.solve(d_expr, target_var)[:4]:
                            sols.append(f"{target_var.name} = {_format_expr(root)}")
                    except Exception:
                        pass
                res_vars = sorted(
                    d_expr.free_symbols | inner_expr.free_symbols | {target_var},
                    key=lambda s: (0 if s == target_var else 1, s.name),
                )
                return {
                    **base,
                    "parsed": True,
                    "kind": "calculus_diff",
                    "lhs": f"d/d{target_var.name}({inner_fmt})",
                    "variables": [s.name for s in res_vars],
                    "simplified": d_str,
                    "derivatives": [
                        {"variable": target_var.name, "label": f"d/d{target_var.name}", "expr": d_str},
                        {"variable": target_var.name, "label": f"d²/d{target_var.name}²", "expr": _format_expr(d2_expr)},
                    ],
                    "solutions": sols,
                    "steps": [
                        f"Differentiate {inner_fmt} with respect to {target_var.name}",
                        f"d/d{target_var.name}({inner_fmt}) = {d_str}",
                    ],
                    "rule_steps": rule_steps,
                    "evaluated": _evaluate_expr_values(d_expr, values, sorted(d_expr.free_symbols, key=lambda s: s.name)),
                    "error": None,
                }

            integ = sp.simplify(sp.integrate(inner_expr, target_var))
            if integ.has(sp.Integral, sp.Piecewise, sp.meijerg, sp.hyper):
                base["error"] = f"No elementary closed-form antiderivative found for ∫({inner_fmt}) d{target_var.name}."
                return base
            integ_str = f"{_format_expr(integ)} + C"
            res_vars = sorted(
                integ.free_symbols | inner_expr.free_symbols | {target_var},
                key=lambda s: (0 if s == target_var else 1, s.name),
            )
            return {
                **base,
                "parsed": True,
                "kind": "calculus_integral",
                "lhs": f"∫({inner_fmt}) d{target_var.name}",
                "variables": [s.name for s in res_vars],
                "simplified": integ_str,
                "integral": integ_str,
                "derivatives": [
                    {
                        "variable": target_var.name,
                        "label": f"Check d/d{target_var.name}",
                        "expr": _format_expr(sp.simplify(sp.diff(integ, target_var))),
                    }
                ],
                "steps": [
                    f"Antidifferentiate {inner_fmt} with respect to {target_var.name}",
                    f"∫({inner_fmt}) d{target_var.name} = {integ_str}",
                ],
                "rule_steps": [
                    {
                        "rule": "Antiderivative / Integral",
                        "detail": f"Find a function whose derivative wrt {target_var.name} equals {inner_fmt}, then add constant + C.",
                        "expression": f"∫({inner_fmt}) d{target_var.name} = {integ_str}",
                    }
                ],
                "evaluated": _evaluate_expr_values(integ, values, sorted(integ.free_symbols, key=lambda s: s.name)),
                "error": None,
            }
        except Exception:
            base["error"] = "Could not parse calculus expression; try d/dx(sin(x)*x^2) or integrate(x^2, x)."
            return base

    sympy_text = _preprocess_for_sympy(trimmed)
    if _has_unsupported_syntax(sympy_text):
        base["error"] = "Conceptual or set notation; click Explain Locally or Ask Coach for a guided walkthrough."
        return base

    try:
        kind = "expression"
        lhs_label: str | None = None
        lhs_expr_parsed: sp.Expr | None = None
        rhs_expr_parsed: sp.Expr | None = None
        eval_expr: sp.Expr
        var_order: list[str] = []

        if "=" in sympy_text:
            lhs_raw, rhs_raw = [p.strip() for p in sympy_text.split("=", 1)]
            if not lhs_raw or not rhs_raw:
                raise ValueError("Incomplete equation")
            func_match = _FUNC_DEF_RE.match(lhs_raw)
            if func_match:
                kind = "function_def"
                fn_name = func_match.group(1)
                fn_args = [a.strip() for a in func_match.group(2).split(",")]
                lhs_label = f"{fn_name}({', '.join(fn_args)})"
                var_order = fn_args
                eval_expr = _safe_parse(rhs_raw)
                zero_form = eval_expr
            else:
                kind = "equation"
                lhs_expr = _safe_parse(lhs_raw)
                rhs_expr = _safe_parse(rhs_raw)
                lhs_expr_parsed = lhs_expr
                rhs_expr_parsed = rhs_expr
                lhs_label = _format_expr(lhs_expr)
                zero_form = sp.simplify(lhs_expr - rhs_expr)
                if lhs_expr.is_Symbol and len(rhs_expr.free_symbols) >= 1 and lhs_expr not in rhs_expr.free_symbols:
                    eval_expr = rhs_expr
                else:
                    eval_expr = zero_form
        else:
            eval_expr = _safe_parse(sympy_text)
            zero_form = eval_expr

        all_syms = sorted(
            (zero_form.free_symbols | eval_expr.free_symbols),
            key=lambda s: (var_order.index(s.name) if s.name in var_order else 999, s.name),
        )
        variables = [s for s in all_syms]
        eval_syms = sorted(
            eval_expr.free_symbols,
            key=lambda s: (var_order.index(s.name) if s.name in var_order else 999, s.name),
        )

        simplified = sp.simplify(eval_expr)
        simplified_str = _format_expr(simplified)
        expanded_expr = sp.expand(eval_expr)
        expanded_str = _format_expr(expanded_expr)
        expanded = expanded_str if expanded_expr != simplified and expanded_str != simplified_str else None

        factored: str | None = None
        if sp.count_ops(simplified) <= 25:
            try:
                fac = sp.factor(simplified)
                fac_str = _format_expr(fac)
                if fac != simplified and fac_str != simplified_str and fac_str != expanded:
                    factored = fac_str
            except Exception:
                factored = None

        # Derivatives + Rule Steps
        derivatives: list[dict[str, str]] = []
        rule_steps: list[dict[str, str]] = []

        if kind == "function_def":
            fn_stem = (lhs_label or "f").split("(")[0]
            for v in eval_syms[:4]:
                d_expr = sp.simplify(sp.diff(simplified, v))
                lbl = f"d{fn_stem}/d{v.name}" if len(eval_syms) == 1 else f"∂{fn_stem}/∂{v.name}"
                derivatives.append({"variable": v.name, "label": lbl, "expr": _format_expr(d_expr)})
            for v in eval_syms[:3]:
                lbl = f"d{fn_stem}/d{v.name}" if len(eval_syms) == 1 else f"∂{fn_stem}/∂{v.name}"
                rule_steps.extend(_derivative_rule_steps(simplified, v, lbl))
        elif kind == "expression" and eval_syms:
            v = eval_syms[0]
            d_expr = sp.simplify(sp.diff(simplified, v))
            lbl = f"d/d{v.name}"
            derivatives.append({"variable": v.name, "label": lbl, "expr": _format_expr(d_expr)})
            rule_steps.extend(_derivative_rule_steps(simplified, v, lbl))

        # Integral (1-variable non-equations only)
        integral_str: str | None = None
        if kind in ("expression", "function_def") and len(eval_syms) == 1 and sp.count_ops(simplified) <= 25:
            try:
                integ = sp.integrate(simplified, eval_syms[0])
                if not integ.has(sp.Integral, sp.Piecewise, sp.meijerg, sp.hyper):
                    integral_str = f"{_format_expr(integ)} + C"
                    rule_steps.append(
                        {
                            "rule": "Integral Sum / Power Rule",
                            "detail": f"Antidifferentiate each term wrt {eval_syms[0].name} (add 1 to exponent, divide) + C.",
                            "expression": f"∫({simplified_str}) d{eval_syms[0].name} = {integral_str}",
                        }
                    )
            except Exception:
                integral_str = None

        # Solve / Critical points / Rearrangements
        solutions: list[str] = []
        solve_target: sp.Symbol | None = None
        if kind == "function_def" and 1 <= len(eval_syms) <= 3:
            try:
                grad = [sp.diff(simplified, v) for v in eval_syms]
                crit = sp.solve(grad, eval_syms, dict=True)
                for sol in crit[:4]:
                    parts = [f"{k.name} = {_format_expr(val)}" for k, val in sol.items()]
                    solutions.append(f"Critical ({', '.join(parts)})")
                if solutions:
                    rule_steps.append(
                        {
                            "rule": "Critical Point (∇ = 0)",
                            "detail": "Set derivatives to zero to find stationary points.",
                            "expression": "; ".join(solutions),
                        }
                    )
            except Exception:
                pass
        elif kind == "equation":
            if solve_for:
                solve_target = next((s for s in variables if s.name == solve_for), None)
            if solve_target is None and len(variables) == 1:
                solve_target = variables[0]
            if solve_target is not None:
                try:
                    sols = sp.solve(zero_form, solve_target)
                    for sol in sols[:4]:
                        solutions.append(f"{solve_target.name} = {_format_expr(sol)}")
                except Exception:
                    pass
            elif 2 <= len(variables) <= 4:
                for v in variables:
                    try:
                        sols = sp.solve(zero_form, v)
                        if sols:
                            solutions.append(f"{v.name} = {_format_expr(sols[0])}")
                    except Exception:
                        continue
            if lhs_expr_parsed is not None and rhs_expr_parsed is not None:
                rule_steps.extend(_equation_rule_steps(lhs_expr_parsed, rhs_expr_parsed, zero_form, variables, solutions))
        elif kind == "expression" and len(eval_syms) == 1:
            try:
                sols = sp.solve(simplified, eval_syms[0])
                for sol in sols[:4]:
                    solutions.append(f"{eval_syms[0].name} = {_format_expr(sol)}")
                if solutions:
                    rule_steps.append(
                        {
                            "rule": "Solve Roots (= 0)",
                            "detail": f"Values of {eval_syms[0].name} where the expression vanishes.",
                            "expression": ", ".join(solutions),
                        }
                    )
            except Exception:
                pass

        # Optional numeric evaluation
        evaluated: dict[str, str] | None = None
        eval_vars = eval_syms if kind in ("function_def", "expression") or (lhs_label and lhs_label not in [s.name for s in eval_syms]) else variables
        if values:
            subs_map: dict[sp.Symbol, float] = {}
            for sym in eval_vars:
                if sym.name in values:
                    subs_map[sym] = float(values[sym.name])
            if subs_map and len(subs_map) == len(eval_vars):
                subbed = sp.simplify(eval_expr.subs(subs_map))
                num_val = complex(subbed.evalf())
                numeric_str = (
                    f"{num_val.real:.8g}".rstrip(".")
                    if abs(num_val.imag) < 1e-10
                    else f"{num_val.real:.6g} + {num_val.imag:.6g}i"
                )
                evaluated = {
                    "exact": _format_expr(subbed),
                    "numeric": numeric_str,
                }

        var_names = [s.name for s in (eval_syms if kind == "function_def" or eval_vars == eval_syms else variables)]
        steps = _build_steps(kind, lhs_label or "expr", eval_expr, variables, simplified, derivatives, solutions, solve_target)

        return {
            **base,
            "parsed": True,
            "kind": kind,
            "lhs": lhs_label,
            "variables": var_names,
            "simplified": simplified_str,
            "expanded": expanded,
            "factored": factored,
            "derivatives": derivatives,
            "integral": integral_str,
            "solutions": solutions,
            "steps": steps,
            "rule_steps": rule_steps,
            "evaluated": evaluated,
            "error": None,
        }
    except Exception:
        base["error"] = "Conceptual or partial notation; click Explain Locally or Ask Coach for a guided walkthrough."
        return base
