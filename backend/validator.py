"""Deterministic Python AST formula evaluator & semantic validator for ConceptPlay 2.0 DSL.

Used both by the FastAPI server (`backend/app.py`) and the 20-Document Evaluation Suite
(`eval/run_eval.py`) to verify compiled JSON documents (including `bespoke_sandbox` and
`factualOnly` compare matrices) and generate exact error feedback for the LLM Auto-Fix loop.
"""

from __future__ import annotations

import ast
import math
import re
from typing import Any, Dict, List, Tuple

ALLOWED_FUNCS = {
    "min": min,
    "max": max,
    "abs": abs,
    "sqrt": lambda x: math.sqrt(max(0.0, float(x))),
    "log": lambda x: math.log(max(1e-9, float(x))),
    "ln": lambda x: math.log(max(1e-9, float(x))),
    "exp": lambda x: math.exp(min(20.0, float(x))),
    "sin": lambda x: math.sin(float(x)),
    "cos": lambda x: math.cos(float(x)),
    "floor": lambda x: math.floor(float(x)),
    "ceil": lambda x: math.ceil(float(x)),
    "pow": math.pow,
    "clamp": lambda x, lo, hi: min(float(hi), max(float(lo), float(x))),
    "round": lambda x, d=0: round(float(x), int(d)),
    "ifelse": lambda cond, t_val, f_val: float(t_val) if float(cond) > 0 else float(f_val),
}

IDENT_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]*$")
VALID_EPISTEMIC_MODES = {"exact_formula", "empirical_fit", "conceptual_model"}
BANNED_SANDBOX_COLORS = ("#2563eb", "#0f172a", "#ff0000", "#00ff00", "#0000ff")


def eval_safe_formula(expr: str, env: Dict[str, float]) -> float:
    """Safely evaluate a ConceptPlay arithmetic expression via Python's AST (no eval!)."""
    py_expr = re.sub(r"\bMath\.", "", expr).replace("^", "**")
    try:
        tree = ast.parse(py_expr, mode="eval")
    except SyntaxError as exc:
        raise ValueError(f'Syntax error in formula "{expr}": {exc.msg}') from exc

    def _eval(node: ast.AST) -> float:
        if isinstance(node, ast.Expression):
            return _eval(node.body)
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return float(node.value)
        if isinstance(node, ast.Name):
            if node.id == "PI":
                return math.pi
            if node.id == "E":
                return math.e
            if node.id not in env:
                raise ValueError(f'Undefined parameter "{node.id}" referenced in formula "{expr}"')
            return float(env[node.id])
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.UAdd, ast.USub)):
            val = _eval(node.operand)
            return val if isinstance(node.op, ast.UAdd) else -val
        if isinstance(node, ast.BinOp):
            left = _eval(node.left)
            right = _eval(node.right)
            if isinstance(node.op, ast.Add):
                return left + right
            if isinstance(node.op, ast.Sub):
                return left - right
            if isinstance(node.op, ast.Mult):
                return left * right
            if isinstance(node.op, ast.Div):
                return 0.0 if abs(right) < 1e-12 else left / right
            if isinstance(node.op, ast.Mod):
                return 0.0 if abs(right) < 1e-12 else left % right
            if isinstance(node.op, ast.Pow):
                return math.pow(left, right)
        if isinstance(node, ast.Compare) and len(node.ops) == 1 and len(node.comparators) == 1:
            left = _eval(node.left)
            right = _eval(node.comparators[0])
            op = node.ops[0]
            if isinstance(op, ast.Gt):
                return 1.0 if left > right else 0.0
            if isinstance(op, ast.Lt):
                return 1.0 if left < right else 0.0
            if isinstance(op, ast.GtE):
                return 1.0 if left >= right else 0.0
            if isinstance(op, ast.LtE):
                return 1.0 if left <= right else 0.0
            if isinstance(op, ast.Eq):
                return 1.0 if abs(left - right) < 1e-9 else 0.0
            if isinstance(op, ast.NotEq):
                return 1.0 if abs(left - right) >= 1e-9 else 0.0
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            fn_name = node.func.id
            if fn_name not in ALLOWED_FUNCS:
                raise ValueError(f'Unknown function "{fn_name}" in formula "{expr}"')
            args = [_eval(arg) for arg in node.args]
            return float(ALLOWED_FUNCS[fn_name](*args))
        raise ValueError(f'Disallowed AST node "{type(node).__name__}" in formula "{expr}"')

    result = _eval(tree)
    if not math.isfinite(result):
        raise ValueError(f'Formula "{expr}" evaluated to non-finite value')
    return result


def validate_explainer_doc(doc: Any) -> Tuple[bool, List[str]]:
    """Validate a ConceptPlay 2.0 InteractiveExplainerDoc dict and return (is_valid, error_messages)."""
    errors: List[str] = []
    if not isinstance(doc, dict):
        return False, ["Document root must be a JSON object."]

    if not str(doc.get("title", "")).strip():
        errors.append('Missing non-empty "title".')
    if not str(doc.get("subtitle", "")).strip():
        errors.append('Missing non-empty "subtitle".')
    tldr = doc.get("tldr")
    if not isinstance(tldr, list) or len(tldr) < 2:
        errors.append('"tldr" must contain at least 2 takeaway bullets.')

    blocks = doc.get("blocks")
    if not isinstance(blocks, list) or len(blocks) < 2:
        errors.append('"blocks" must contain at least 2 blocks.')
        return False, errors

    passages = doc.get("sourcePassages")
    passage_ids = {p.get("id") for p in passages if isinstance(p, dict) and p.get("id")} if isinstance(passages, list) else set()

    has_interactive = False
    for idx, block in enumerate(blocks):
        if not isinstance(block, dict):
            errors.append(f"blocks[{idx}]: must be an object.")
            continue
        btype = block.get("type")
        prefix = f"blocks[{idx}] ({btype})"

        anchor_ids = block.get("sourceAnchorIds")
        if passage_ids and isinstance(anchor_ids, list):
            for aid in anchor_ids:
                if aid not in passage_ids:
                    errors.append(f'{prefix}: sourceAnchorId "{aid}" not found in sourcePassages.')

        if btype == "bespoke_sandbox":
            has_interactive = True
            ep_mode = block.get("epistemicMode")
            if ep_mode not in VALID_EPISTEMIC_MODES:
                errors.append(f'{prefix}: invalid epistemicMode "{ep_mode}".')

            params = block.get("params")
            env: Dict[str, float] = {}
            if not isinstance(params, list) or not params:
                errors.append(f"{prefix}: bespoke_sandbox requires non-empty params list.")
            else:
                for p in params:
                    pid = str(p.get("id", ""))
                    if not IDENT_RE.match(pid):
                        errors.append(f'{prefix}: invalid param id "{pid}".')
                    pmin, pmax, pstep = p.get("min"), p.get("max"), p.get("step")
                    if not isinstance(pmin, (int, float)) or not isinstance(pmax, (int, float)) or pmin >= pmax:
                        errors.append(f'{prefix}: param "{pid}" must have numeric min < max.')
                    if not isinstance(pstep, (int, float)) or pstep <= 0:
                        errors.append(f'{prefix}: param "{pid}" must have step > 0.')
                    env[pid] = float(p.get("defaultValue", pmin if isinstance(pmin, (int, float)) else 1.0))

            outputs = block.get("outputs")
            if isinstance(outputs, list):
                for out in outputs:
                    try:
                        eval_safe_formula(str(out.get("formula", "")), env)
                    except ValueError as exc:
                        errors.append(f'{prefix} output "{out.get("id")}": {exc}')

            html = str(block.get("sandboxHtml", "")).strip()
            lower_html = html.lower()
            if len(html) < 120:
                errors.append(f"{prefix}: sandboxHtml must be at least 120 characters.")
            if "<svg" not in lower_html and "<canvas" not in lower_html:
                errors.append(f"{prefix}: sandboxHtml must contain an <svg> or <canvas> element.")
            if "renderConceptStage" not in html:
                errors.append(f"{prefix}: sandboxHtml must define window.renderConceptStage.")
            if re.search(r"Math\.random\s*\(", html):
                errors.append(f"{prefix}: sandboxHtml must be deterministic (Math.random() forbidden).")
            for banned in BANNED_SANDBOX_COLORS:
                if banned in lower_html:
                    errors.append(f'{prefix}: sandboxHtml contains banned color "{banned}".')

        elif btype == "simulator":
            has_interactive = True
            params = block.get("params")
            if not isinstance(params, list) or not params:
                errors.append(f"{prefix}: simulator requires non-empty params list.")
                continue
            env = {}
            for p in params:
                pid = str(p.get("id", ""))
                if not IDENT_RE.match(pid):
                    errors.append(f'{prefix}: invalid param id "{pid}".')
                pmin, pmax, pstep = p.get("min"), p.get("max"), p.get("step")
                if not isinstance(pmin, (int, float)) or not isinstance(pmax, (int, float)) or pmin >= pmax:
                    errors.append(f'{prefix}: param "{pid}" must have numeric min < max.')
                if not isinstance(pstep, (int, float)) or pstep <= 0:
                    errors.append(f'{prefix}: param "{pid}" must have step > 0.')
                env[pid] = float(p.get("defaultValue", pmin if isinstance(pmin, (int, float)) else 1.0))

            sweep_id = block.get("sweepParamId")
            if sweep_id not in env:
                errors.append(f'{prefix}: sweepParamId "{sweep_id}" not in params {list(env.keys())}.')

            outputs = block.get("outputs")
            if not isinstance(outputs, list) or not outputs:
                errors.append(f"{prefix}: simulator requires non-empty outputs.")
            else:
                for out in outputs:
                    try:
                        eval_safe_formula(str(out.get("formula", "")), env)
                    except ValueError as exc:
                        errors.append(f'{prefix} output "{out.get("id")}": {exc}')

            series = block.get("chartSeries")
            if not isinstance(series, list) or not series:
                errors.append(f"{prefix}: simulator requires non-empty chartSeries.")
            else:
                for s in series:
                    try:
                        eval_safe_formula(str(s.get("formula", "")), env)
                    except ValueError as exc:
                        errors.append(f'{prefix} chartSeries "{s.get("label")}": {exc}')

        elif btype == "step_flow":
            has_interactive = True
            steps = block.get("steps")
            if not isinstance(steps, list) or len(steps) < 2:
                errors.append(f"{prefix}: step_flow requires at least 2 steps.")

        elif btype == "compare_matrix":
            has_interactive = True
            dims = block.get("dimensions")
            opts = block.get("options")
            factual_only = bool(block.get("factualOnly", False))
            if not isinstance(dims, list) or len(dims) < 2 or not isinstance(opts, list) or len(opts) < 2:
                errors.append(f"{prefix}: compare_matrix requires >=2 dimensions and >=2 options.")
            else:
                dim_keys = [d.get("key") for d in dims]
                for opt in opts:
                    if factual_only:
                        notes = opt.get("notes") or {}
                        for k in dim_keys:
                            if not str(notes.get(k, "")).strip():
                                errors.append(f'{prefix}: factualOnly option "{opt.get("name")}" missing note for "{k}".')
                    else:
                        scores = opt.get("scores") or {}
                        for k in dim_keys:
                            sc = scores.get(k)
                            if not isinstance(sc, (int, float)) or sc < 1 or sc > 5:
                                errors.append(f'{prefix}: option "{opt.get("name")}" invalid score for "{k}".')

        elif btype == "deep_dive_cards":
            cards = block.get("cards")
            if not isinstance(cards, list) or len(cards) < 2:
                errors.append(f"{prefix}: deep_dive_cards requires at least 2 cards.")

        elif btype == "quiz":
            has_interactive = True
            qs = block.get("questions")
            if not isinstance(qs, list) or not qs:
                errors.append(f"{prefix}: quiz requires at least 1 question.")
            else:
                for qidx, q in enumerate(qs):
                    choices = q.get("choices")
                    cidx = q.get("correctIndex")
                    if not isinstance(choices, list) or len(choices) < 2:
                        errors.append(f"{prefix}.questions[{qidx}]: requires >=2 choices.")
                    elif not isinstance(cidx, int) or cidx < 0 or cidx >= len(choices):
                        errors.append(f"{prefix}.questions[{qidx}]: correctIndex out of range.")
        else:
            errors.append(f'{prefix}: unsupported block type "{btype}".')

    if not has_interactive:
        errors.append("Document must contain at least one interactive block.")

    return len(errors) == 0, errors
