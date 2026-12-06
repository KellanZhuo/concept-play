# ConceptPlay 2.0 — Grounded Interactive Explainer Compiler

> **Live Demo**: https://kellanzhuo.github.io/concept-play/
>
> Turn dense technical papers, architecture specs, and PRDs into **source-grounded, bespoke interactive explainers** — combining **Warm Luminescent Paper-Technical Editorial Design**, **Fixed-Stage (`840×460`) Isolated Visual Micro-Sandboxes**, **Dual Verification (Deterministic AST + Offscreen Render Probe)**, and a **Gemini 4 Dual-Track Execution Engine**.

![ConceptPlay 2.0 Preview](docs/hero-preview.png)

---

## Why ConceptPlay 2.0 Beats Raw LLM Chat / Canvas

| Dimension | Raw LLM Canvas / Chat | **ConceptPlay 2.0** |
| :--- | :--- | :--- |
| **Visual & Cognitive Reliability** | Free-form HTML frequently throws runtime errors, collapses on resize, or loses sliders. | **Fixed Logical Stage (`840×460`)** inside `<iframe sandbox="allow-scripts">` + **Dual Verification** (Safe AST Math Validator + Live Offscreen Render Probe + `<= 2` Auto-Fix rounds). |
| **Trust & Epistemic Honesty** | Fabricates arbitrary numbers/scores and disconnects from the original paper. | **Bidirectional Source Grounding Drawer (`[§1]`–`[§4]`)** highlighting exact verbatim passages + explicit **Epistemic Stamp** (`原文精确公式` / `实测数据拟合` / `机制状态推演`) + `factualOnly` comparison tables. |
| **Frontier Compute Access** | Locked behind paid API billing or single chat window. | **Dual-Track Gemini 4 Engine**: Track A direct API (`gemini-4-hydrogen` free tier with `HIGH`/`XHIGH` thinking, plus `gemini-4-carbon/neon` & OpenAI-compatible APIs) + Track B **Zero-API Flagship Web Bridge** (paste protocol into Gemini 4 Carbon / ChatGPT web → import & deterministically verify). |
| **Aesthetic & Tactile Craft** | Generic flat Tailwind SaaS cards & harsh blue/navy headers. | **Warm Luminescent Paper-Technical System** (`.agents/skills/conceptplay-aesthetic`): Claude/Anthropic warm ivory ramp (`#FAF9F5`), 4 content-adaptive OKLCH muted themes, 6-layer warm umber shadows, pointer-driven specular flashlight rim, stepped progressive top blur, and interruptible spring choreography. |

---

## Architecture Overview

1. **Workspace Design Skill (`.agents/skills/conceptplay-aesthetic/`)**:
   - Encodes quantitative OKLCH theme tokens, anti-slop guardrails, pointer flashlight geometry, and the `840×460` deterministic sandbox visual contract.
2. **Frontend (`React 19 + TypeScript + Vite 6 + Tailwind v4 + Motion + Vitest`)**:
   - `frontend/src/schema/dsl.ts`: Safe recursive-descent math evaluator (zero `eval()`) + ConceptPlay 2.0 AST validator (`bespoke_sandbox`, `factualOnly` matrices, `sourcePassages` anchor closure).
   - `frontend/src/components/BespokeSandboxBlock.tsx` & `frontend/src/compiler/sandboxProbe.ts`: Zero-XSS `<iframe sandbox="allow-scripts">` host with 60fps `postMessage` parameter sync, `[§N]` click forwarding, and live offscreen error probing.
   - `frontend/src/compiler/clientCompiler.ts`: Multi-stage Gemini 4 Dual-Track compiler (`gemini-4-hydrogen` default with `thinkingConfig`), Track B Flagship Web Bridge, and single-block local recompilation.
   - `frontend/src/exporter/htmlExporter.ts`: One-click offline single-file `.html` exporter preserving warm paper tokens and interactive `840×460` sandboxes.
3. **Backend & Evaluation (`Python 3.11 + FastAPI + Python AST + Pytest`)**:
   - `backend/validator.py` & `backend/tests/test_validator.py`: Python AST formula & ConceptPlay 2.0 DSL validator.
   - `eval/corpus_20.json` & `eval/run_eval.py`: Reproducible 20-document evaluation suite (`--dry-run` offline & `--live` with `GEMINI_API_KEY`).

---

## Local Development & Verification

```powershell
# Frontend tests & production build
cd frontend
npm install
npx vitest run
npm run build

# Backend tests & offline Eval dry-run
cd ..
python -m pytest backend/tests
python eval/run_eval.py --dry-run
```

Built by [Kellan Zhuo (卓凯珩)](https://github.com/KellanZhuo).
