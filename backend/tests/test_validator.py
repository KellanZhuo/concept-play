import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from validator import eval_safe_formula, validate_explainer_doc


def sample_valid_doc():
    return {
        "id": "demo-doc",
        "title": "RAG 分块粒度与检索精度权衡",
        "subtitle": "探索 Chunk Size 与 Top-K 之间的延迟与召回平衡",
        "category": "LLM 工程",
        "readingMinutes": 4,
        "tldr": ["子块检索提升语义聚焦度", "重排器抑制中间迷失效应"],
        "sourceSummary": "RAG 核心参数工程实践",
        "sourcePassages": [
            {"id": "p1", "label": "§1 · 分块权衡", "excerpt": "分块过小切断上下文，过大稀释向量语义。"}
        ],
        "blocks": [
            {
                "id": "sb-1",
                "type": "bespoke_sandbox",
                "title": "RAG 检索窗口动态沙盒",
                "subtitle": "拖动分块粒度与召回数量观察预算变化",
                "epistemicMode": "exact_formula",
                "sourceAnchorIds": ["p1"],
                "params": [
                    {"id": "chunk_sz", "label": "Chunk Size", "min": 128, "max": 1024, "step": 128, "defaultValue": 512},
                    {"id": "top_k", "label": "Top-K", "min": 1, "max": 10, "step": 1, "defaultValue": 5},
                ],
                "outputs": [
                    {"id": "ctx_tokens", "label": "Prompt Tokens", "formula": "chunk_sz * top_k", "precision": 0}
                ],
                "sandboxHtml": "<svg viewBox='0 0 840 460'><rect x='40' y='40' width='120' height='80' fill='var(--theme-primary)'/></svg><script>window.renderConceptStage=function(p,t){return p.chunk_sz*p.top_k;};</script>",
                "takeaway": "控制总预算在 2500 tokens 内兼顾延迟与精度。",
            },
            {
                "id": "cmp-1",
                "type": "compare_matrix",
                "title": "分块策略事实对照",
                "subtitle": "无虚构打分",
                "factualOnly": True,
                "dimensions": [{"key": "d1", "label": "语义聚焦"}, {"key": "d2", "label": "上下文完整度"}],
                "options": [
                    {"id": "o1", "name": "小块检索", "tagline": "128 tokens", "notes": {"d1": "匹配精度高", "d2": "易切断跨段语境"}},
                    {"id": "o2", "name": "父子窗口扩展", "tagline": "Small-to-Big", "notes": {"d1": "子块精准召回", "d2": "父块补齐背景"}},
                ],
            },
            {
                "id": "quiz-1",
                "type": "quiz",
                "title": "概念自测",
                "subtitle": "快测",
                "questions": [
                    {
                        "id": "q1",
                        "question": "Top-K 过大最容易导致什么现象？",
                        "choices": ["Lost in the Middle", "梯度消失"],
                        "correctIndex": 0,
                        "explanation": "过多低相关上下文会稀释注意力。",
                    }
                ],
            },
        ],
    }


def test_safe_formula_math_and_security():
    assert eval_safe_formula("2 * d * r", {"d": 64, "r": 4}) == 512.0
    assert eval_safe_formula("ifelse(k >= 5, 100, 50)", {"k": 6}) == 100.0
    assert eval_safe_formula("clamp(round(10 / 3, 2), 0, 5)", {}) == 3.33

    try:
        eval_safe_formula("__import__('os').system('echo hi')", {})
        assert False, "Should have blocked unsafe call"
    except ValueError as exc:
        assert "Unknown function" in str(exc) or "Disallowed" in str(exc)


def test_validator_accepts_v2_sandbox_and_flags_violations():
    doc = sample_valid_doc()
    valid, errors = validate_explainer_doc(doc)
    assert valid is True
    assert errors == []

    # Break variable name, inject banned color & Math.random(), and break quiz index
    doc["blocks"][0]["outputs"][0]["formula"] = "wrong_var * top_k"
    doc["blocks"][0]["sandboxHtml"] += "/* #2563eb Math.random() */"
    doc["blocks"][2]["questions"][0]["correctIndex"] = 9
    valid2, errors2 = validate_explainer_doc(doc)
    assert valid2 is False
    assert any("wrong_var" in e for e in errors2)
    assert any("#2563eb" in e for e in errors2)
    assert any("Math.random" in e for e in errors2)
    assert any("correctIndex" in e for e in errors2)
