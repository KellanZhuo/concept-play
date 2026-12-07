<div align="center">

<img src="docs/banner-hero.svg" alt="ConceptPlay 2.0 — Source-Grounded Interactive Explainer Compiler" width="100%" />

<br />

<h3>
  <strong>ConceptPlay 2.0</strong> · 可溯源 AI 互动图解编译引擎<br />
  <sub><em>Source-Grounded Interactive Explainer Compiler for Dense Papers, System Specs &amp; PRDs</em></sub>
</h3>

<p>
  <strong>将晦涩论文、技术架构与产品方案，现场编译为「双向原文锚定 + 840×460 动态微沙盒 + 双层自愈校验」的交互式数字读物。</strong><br />
  <sub>Transform dense technical papers, architecture specs, and PRDs into verifiable, tactile interactive explainers — backed by deterministic AST validation, offscreen render probing, and a Gemini 4 Dual-Track compute engine.</sub>
</p>

<p>
  <a href="https://kellanzhuo.github.io/concept-play/"><img src="https://img.shields.io/badge/🌐_Live_Demo-在线体验-2F6F62?style=flat-square" alt="Live Demo" /></a>
  <a href="https://github.com/KellanZhuo/concept-play/actions/workflows/deploy.yml"><img src="https://github.com/KellanZhuo/concept-play/actions/workflows/deploy.yml/badge.svg" alt="CI & Deploy" /></a>
  <img src="https://img.shields.io/badge/Compute-Gemini_4_Dual--Track-9C6328?style=flat-square" alt="Gemini 4 Dual-Track" />
  <img src="https://img.shields.io/badge/Verification-Safe_AST_%2B_Render_Probe_(100%25)-A4523B?style=flat-square" alt="Dual Verification" />
  <img src="https://img.shields.io/badge/Design_Skill-Warm_Paper_OKLCH_%2B_Spring-435A84?style=flat-square" alt="Warm Paper OKLCH" />
  <img src="https://img.shields.io/badge/Stack-React_19_·_TS_·_FastAPI_·_Vitest-181715?style=flat-square" alt="Tech Stack" />
</p>

<p>
  <a href="#-why-conceptplay-20--核心痛点与产品定位">核心价值 Why 2.0</a> ·
  <a href="#-complete-user--compute-paths--全链路使用与算力路径全景">全链路路径 Paths</a> ·
  <a href="#-interactive-visual-tour--核心界面与自适应主题实拍全景">界面实拍 Visual Tour</a> ·
  <a href="#-system-architecture--dual-verification--底层系统架构与双层自愈引擎">底层架构 Architecture</a> ·
  <a href="#-externalized-aesthetic--motion-skill--外置审美与物理动效规范">审美规范 Skill</a> ·
  <a href="#-20-document-evaluation--repository-map--20-篇基准评测与仓库导航">评测与结构 Eval</a> ·
  <a href="#-quick-start--verification--本地运行与测试复现">本地运行 Quick Start</a>
</p>

<br />

<img src="docs/hero-preview.png" alt="ConceptPlay 2.0 Flagship Interface — LoRA Low-Rank Matrix Bypass Interactive Sandbox" width="96%" />

<p>
  <sub>
    <b>首屏实拍 · First-Screen Live Capture (Sage Pine Theme):</b>
    ≤80 字克制编辑部首屏 + <code>原文精确公式</code> 认识论戳记 + <code>[§1] [§3]</code> 双向原文锚点 + <code>840×460</code> 零 XSS 隔离动态微沙盒 + 60fps 触感滑块实时推演。<br />
    <em>Calm editorial header (&le;80 words), explicit epistemic stamp, bidirectional <code>[§1]–[§4]</code> source anchors, and a fixed-stage <code>840×460</code> sandbox synced at 60fps via <code>postMessage</code>.</em>
  </sub>
</p>

</div>

---

## 🎯 Why ConceptPlay 2.0? · 核心痛点与产品定位

面对硬核论文、算法原理与复杂 PRD，**传统大模型对话**容易产出大段难消化的静态总结，而**无约束的一次性 HTML/Canvas 生成**则频繁出现代码报错、布局塌陷、虚构数字与脱离原文等致命缺陷。ConceptPlay 2.0 通过「**受控编译契约 + 双层确定性自愈 + 双向原文溯源 + 外置编辑部审美规范**」，把生成式 UI 从“抽卡玩具”打磨为**可信、可验证、可离线交付的知识工具**。

<sub><em>Raw LLM chat produces walls of passive prose, while unconstrained one-shot HTML/Canvas generation frequently breaks at runtime, collapses on resize, or hallucinates metrics. ConceptPlay 2.0 turns generative UI into a reliable, verifiable, source-grounded publishing engine.</em></sub>

| 维度 · Dimension | 传统大模型对话 / 自由 HTML 生成<br /><sub>Raw LLM Chat / Free-Form Canvas</sub> | **ConceptPlay 2.0**<br /><sub>Grounded Interactive Explainer Compiler</sub> |
| :--- | :--- | :--- |
| **视觉与运行稳定性**<br /><sub>Visual &amp; Runtime Reliability</sub> | 自由拼装 HTML/JS 易报运行时错误、滑块失灵或缩放塌陷（20 篇基准集通过率仅 `55%`）。<br /><sub>Unconstrained HTML frequently throws JS errors or breaks layout (only <code>55%</code> pass rate on 20-doc Eval).</sub> | **`840×460` 固定逻辑画布**隔离沙盒 + **双层自愈校验**（安全 AST 校验 + 离屏渲染探针 + `≤2` 轮定向修复），20 篇评测集 **`100%` 通过**。<br /><sub>Fixed <code>840×460</code> isolated sandbox + Dual Verification (Safe AST + Live Offscreen Render Probe) achieving <code>100%</code> Eval pass rate.</sub> |
| **原文溯源与可信度**<br /><sub>Source Fidelity &amp; Trust</sub> | 总结与原文割裂，读者无法核实图表与结论是否来自源材料。<br /><sub>Summaries detach from the original paper, leaving claims unverifiable.</sub> | **双向原文溯源抽屉 (`[§1]–[§4]`)**：点击任意实验舱、步骤或测验锚点，侧边即时展开对应原话高亮，亦可由原话反跳实验。<br /><sub>Bidirectional Source Grounding Drawer linking every chamber, step, and quiz directly to verbatim source passages.</sub> |
| **认识论诚实机制**<br /><sub>Epistemic Honesty</sub> | 对定性文章硬编线性公式或虚构 1–5 星评分，误导读者。<br /><sub>Fabricates arbitrary linear formulas and fake 1–5 star scores for qualitative texts.</sub> | 强制显式标注 **认识论戳记**（`原文精确公式` / `实测数据拟合` / `机制状态推演`），定性对比强制启用 `factualOnly: true` 禁用虚构打分。<br /><sub>Mandatory epistemic stamps (<code>exact_formula</code> / <code>empirical_fit</code> / <code>conceptual_model</code>) + <code>factualOnly</code> evidence tables.</sub> |
| **第 4 代算力可达性**<br /><sub>4th-Gen Compute Access</sub> | 依赖昂贵付费 API，遇到云端 `503` 高峰或 `429` 限流直接崩溃失败。<br /><sub>Locked behind paid billing or crashes immediately on transient <code>503/429</code> spikes.</sub> | **双轨第 4 代算力引擎**：轨道 A 支持免费层 `gemini-4-hydrogen` 单轮内生思维链直连 + `503/429` 三轮指数退避自愈；轨道 B **免 API Key 协同桥接** Gemini 4 Carbon / ChatGPT 网页版。<br /><sub>Dual-Track Compute: Track A direct <code>gemini-4-hydrogen</code> single-pass thinking + 503/429 backoff; Track B <code>$0</code> Flagship Web Bridge.</sub> |
| **审美与物理动效**<br /><sub>Editorial Craft &amp; Motion</sub> | 千篇一律的冷蓝/黑底扁平 Tailwind SaaS 模板，信息过载。<br /><sub>Generic flat cold-blue SaaS cards with cluttered first-screen density.</sub> | 外置 `.agents/skills/conceptplay-aesthetic` 设计规范：暖调纸本 (`#FAF9F5`)、4 套自适应低饱和 OKLCH 主题、指针镜面微光边框、五段渐进顶栏模糊与弹簧物理舞台。<br /><sub>Externalized Design Skill: Warm Luminescent Paper, 4 adaptive OKLCH worlds, specular flashlight rim, stepped top blur &amp; spring stages.</sub> |

---

## 🛤️ Complete User & Compute Paths · 全链路使用与算力路径全景

无论你是直接浏览内置案例，还是想现场编译自己的论文/PRD、在无 API Key 情况下借力旗舰网页版模型，或把成果微调后离线分享，ConceptPlay 2.0 已完整打通以下 **4 条端到端路径**：

<sub><em>Whether you explore built-in interactive case studies, compile your own paper via Gemini 4 API, bridge a flagship web chat at $0 API cost, or refine &amp; export standalone offline files, all 4 end-to-end paths are production-ready:</em></sub>

<table>
  <thead>
    <tr>
      <th width="22%">路径 · Path</th>
      <th width="42%">核心链路与交互步骤 · Workflow &amp; Capabilities</th>
      <th width="36%">工程亮点与适用场景 · Highlights &amp; Best For</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Path 1 · 零延迟预置专题精读</b><br /><sub>Zero-Latency Curated Reading</sub></td>
      <td>
        内置 3 篇高信息密度深度案例，打开即玩，自动切换对应 OKLCH 主题世界与 <code>startViewTransition</code> 过场：<br />
        1. <b>LoRA 低秩微调</b>（<code>Sage Pine</code> · 矩阵旁路与 83.2% 参数压缩实测）<br />
        2. <b>桌游冷启动推荐</b>（<code>Ochre Sandstone</code> · 29,506 款商品 12 坑位双层兜底调度台）<br />
        3. <b>PSNR vs CER 代理指标错配</b>（<code>Terracotta Copper</code> · 10pt 高频笔画衰减与空框背离）<br />
        <sub>3 flagship interactive explainers with progressive TL;DR, 60fps tactile sliders &amp; <code>[§1–§4]</code> source drawer.</sub>
      </td>
      <td>
        • 首屏文字严格 <code>≤80</code> 字，告别信息过载<br />
        • 双向原文溯源随时核查核心数字与原话<br />
        <sub>Instant first impression for readers &amp; reviewers with zero setup.</sub>
      </td>
    </tr>
    <tr>
      <td><b>Path 2 · 算力轨道 A：第 4 代 API 直连编译</b><br /><sub>Track A: Gemini 4 Single-Pass Direct API</sub></td>
      <td>
        点击顶栏 <b>「编译新文章」</b> → 粘贴任意技术长文/论文/PRD（或点选内置 3 篇测试样文）→ 浏览器端直连编译：<br />
        • 默认免费层 <code>gemini-4-hydrogen</code>（支持 <code>HIGH</code> / <code>XHIGH</code> 原生思考深度）<br />
        • 同步支持付费 <code>gemini-4-carbon / neon / argon</code> 与 OpenAI 兼容接口（DeepSeek / 千问 / GPT-4o）<br />
        <sub>Browser-direct single-pass native-thinking compilation; API keys stay strictly inside <code>sessionStorage</code>.</sub>
      </td>
      <td>
        • <b>单轮内生思维链合成</b>：将原先 2 次串行调用合二为一，耗时减半、<code>503/429</code> 风险减半<br />
        • <b>503/429 三轮指数退避</b>：<code>2.5s → 5.5s</code> 自动重试，第 3 轮切入 <code>MEDIUM</code> 思考队列加速，仍拥塞自动切换备选 Flash 模型<br />
        <sub>Resilient zero-backend live compilation in the browser.</sub>
      </td>
    </tr>
    <tr>
      <td><b>Path 3 · 算力轨道 B：免 Key 旗舰网页版协同</b><br /><sub>Track B: Zero-API Flagship Web Bridge</sub></td>
      <td>
        没有 API Key 或想白嫖已订阅的网页版旗舰算力？切至 <b>「轨道 B：旗舰网页版协同」</b>：<br />
        ① 一键复制内置 <code>840×460</code> 视觉契约与暖调变量的编译协议包<br />
        ② 发给 Gemini 4 Carbon / ChatGPT / Claude 网页版生成 JSON<br />
        ③ 粘贴回弹窗 → 触发本地确定性 AST + 离屏渲染探针校验并直接渲染<br />
        <sub>1-click copy protocol → run in flagship web UI → paste JSON back for instant local dual verification &amp; rendering.</sub>
      </td>
      <td>
        • <b>$0 API 成本</b>即可调用最强旗舰推理模型<br />
        • 同样享受完整的锚点自愈、字段别名归一化与沙盒安全校验<br />
        <sub>Ideal for zero-budget flagship quality synthesis.</sub>
      </td>
    </tr>
    <tr>
      <td><b>Path 4 · 局部微调重编 &amp; 离线单文件交付</b><br /><sub>Chamber-Level Local Recompile &amp; Offline HTML</sub></td>
      <td>
        对某一个实验舱的视觉隐喻或滑块不满意？或想发给同事/面试官离线查阅？<br />
        • <b>单模块「局部微调」</b>：点击任意模块右上角 <code>局部微调</code>，用自然语言定向精修该模块，不破坏全文其他章节<br />
        • <b>一键「导出 HTML」</b>：打包生成零外部依赖的单文件 <code>.html</code>，双击即可在任意浏览器离线交互<br />
        <sub>Refine a single block via natural language without regenerating the doc, or export a self-contained offline <code>.html</code>.</sub>
      </td>
      <td>
        • 局部重编同样经过双层确定性校验才替换<br />
        • 导出产物完整保留暖调纸本 Token 与 <code>840×460</code> 实时交互沙盒<br />
        <sub>Turns ephemeral AI outputs into shareable, archivable knowledge artifacts.</sub>
      </td>
    </tr>
  </tbody>
</table>

---

## 🖼️ Interactive Visual Tour · 核心界面与自适应主题实拍全景

> 即使暂不打开在线网站，通过以下 **4 张高分实拍界面截图** 也能直观了解 ConceptPlay 2.0 的自适应 OKLCH 主题系统、双向原文溯源抽屉与双轨编译工作台。  
> <sub><em>Even without launching the live demo, these 4 Retina UI captures showcase the adaptive OKLCH theme worlds, bidirectional source grounding drawer, and dual-track Gemini 4 compiler modal.</em></sub>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/showcase-themes-ochre.png" alt="Ochre Sandstone Theme — BoardGame Ark 12-Slot Dual-Tier Switchboard" width="100%" />
      <p align="center">
        <b>① 自适应主题 · Ochre Sandstone（产品策略）</b><br />
        <sub><b>BoardGame Ark 12-Slot Switchboard:</b> 拖动内容/协同权重与评价门槛，实时观察 29,506 款商品召回断流与 4× 扩池兜底补齐 12 坑位及 <code>NDCG@12</code> 变化。</sub>
      </p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/showcase-themes-terracotta.png" alt="Terracotta Copper Theme — TEMPEST Stroke-Frequency vs PSNR/CER Divergence" width="100%" />
      <p align="center">
        <b>② 自适应主题 · Terracotta Copper（评测归因）</b><br />
        <sub><b>PSNR vs CER Metric Mismatch:</b> 拖动去噪平滑强度，直观对比全图 <code>PSNR ↑</code> 与 10pt 细小笔画被抹平跌破 OCR 检出底线导致 <code>CER ↑</code> 恶化的真实背离。</sub>
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/showcase-grounding-drawer.png" alt="Bidirectional Source Grounding Drawer" width="100%" />
      <p align="center">
        <b>③ 双向原文溯源抽屉 · Bidirectional Source Grounding</b><br />
        <sub>点击任意实验舱 <code>[§1]–[§4]</code> 锚点，右侧弹簧抽屉即刻高亮定位对应原文原话；点击 <code>定位到交互实验</code> 可平滑反跳对应交互模块，彻底消除 AI 幻觉黑箱。</sub>
      </p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/showcase-dual-track-compiler.png" alt="Dual-Track Gemini 4 Compile Modal" width="100%" />
      <p align="center">
        <b>④ 双轨编译剧场 · Dual-Track Gemini 4 Compiler</b><br />
        <sub>顶部一键切换「轨道 A：第 4 代 API 直连（<code>gemini-4-hydrogen</code> + <code>HIGH/XHIGH</code> 思考 + <code>503/429</code> 自动退避降级）」与「轨道 B：免 Key 旗舰网页版协同」。</sub>
      </p>
    </td>
  </tr>
</table>

---

## 🏗️ System Architecture & Dual Verification · 底层系统架构与双层自愈引擎

<div align="center">
  <img src="docs/architecture-pipeline.svg" alt="ConceptPlay 2.0 Full-Path Architecture & Dual-Verification Engine" width="100%" />
</div>

<br />

### 核心工程模块拆解 · Core Engineering Pillars

1. **6 类受控互动原语（Controlled 6-Primitive DSL）** — [`frontend/src/schema/dsl.ts`](frontend/src/schema/dsl.ts)
   - `bespoke_sandbox`（`840×460` 固定画布定制动态微沙盒，支持 60fps `postMessage` 参数驱动与内部 `[data-anchor-id]` 点击穿透）
   - `simulator`（参数扫频定量图表） · `step_flow`（带输入/输出样例的状态流转步进器） · `compare_matrix`（支持定量评分与 `factualOnly: true` 纯事实权衡对照） · `deep_dive_cards`（可展开机制深挖与暖黑曜石公式卡片） · `quiz`（即时解析交互测验）
   - <sub><em>6 typed interactive primitives balancing bespoke visual expressiveness with deterministic schema safety.</em></sub>

2. **零 `eval()` 确定性安全公式引擎（Zero-`eval()` Safe Formula Engine）** — [`dsl.ts`](frontend/src/schema/dsl.ts) · [`backend/validator.py`](backend/validator.py) · [`htmlExporter.ts`](frontend/src/exporter/htmlExporter.ts)
   - 前端采用手写递归下降解析器，后端采用 Python `ast` 节点白名单，彻底杜绝任意代码注入；
   - 支持 `min / max / abs / round / sqrt / log / ln / exp / sin / cos / floor / ceil / clamp / pow / ifelse` 与比较运算符，并自动剥离模型偶尔输出的 `Math.` 前缀。
   - <sub><em>Dual TypeScript recursive-descent &amp; Python AST whitelisted math evaluators with automatic <code>Math.*</code> normalization.</em></sub>

3. **零 XSS 沙盒宿主 + 离屏渲染探针 + 别名自愈（Zero-XSS Sandbox &amp; Offscreen Render Probe）** — [`BespokeSandboxBlock.tsx`](frontend/src/components/BespokeSandboxBlock.tsx) · [`sandboxProbe.ts`](frontend/src/compiler/sandboxProbe.ts) · [`clientCompiler.ts`](frontend/src/compiler/clientCompiler.ts)
   - 所有 AI 编译生成的 `sandboxHtml` 均运行在 `<iframe sandbox="allow-scripts">` 隔离域内，拖动滑块通过 `CP_PARAMS` `postMessage` 实现 60fps 无重载更新；
   - 编译校验阶段自动执行静态 JS 语法检查 + 真实浏览器离屏挂载探针（严格校验 `#cp-stage-root` 非空首帧与零运行时异常），配合 `§1→p1` 锚点归一化、常见字段别名自愈与 `≤2` 轮定向 Auto-Fix 闭环。
   - <sub><em>Isolated <code>allow-scripts</code> iframe execution with live offscreen <code>#cp-stage-root</code> render probing, anchor/alias healing, and targeted Auto-Fix retries.</em></sub>

---

## 🎨 Externalized Aesthetic & Motion Skill · 外置审美与物理动效规范

为了从根源上消除“通用 AI 蓝紫/暗黑 SaaS 味”，ConceptPlay 2.0 将整套视觉、色彩、光影与动效标准沉淀为项目级外置设计技能包 **[`.agents/skills/conceptplay-aesthetic/`](.agents/skills/conceptplay-aesthetic/SKILL.md)**（涵盖 `SKILL.md`、`palettes-and-surfaces.md`、`lighting-and-motion.md` 与 `sandbox-visual-contract.md`），同时约束宿主应用与 AI 现场生成的每一个微沙盒：

<sub><em>Rather than relying on ad-hoc prompt adjectives, ConceptPlay 2.0 encodes its entire visual, optical, and kinetic grammar into an externalized workspace Design Skill (<code>.agents/skills/conceptplay-aesthetic/</code>) governing both the host app and AI-compiled micro-sandboxes:</em></sub>

| 主题世界 · Theme World | 适配内容领域 · Domain Routing | 主色 Token (`--theme-primary`) | 柔和浅底 (`--theme-wash`) | 视觉气质 · Aesthetic Character |
| :--- | :--- | :--- | :--- | :--- |
| **`sage-pine`** | 算法机制 / 模型数学<br /><sub>Algorithms &amp; ML Math</sub> | `#2F6F62` | `#EAF3F0` | 沉静松墨绿 · 理性克制的科研推演质感 |
| **`ochre-sandstone`** | 产品策略 / 推荐与经济<br /><sub>Product &amp; Recommender Strategy</sub> | `#9C6328` | `#F7EFE4` | 温润赭石砂 · 纸本商业分析与策略调度感 |
| **`slate-indigo`** | 系统架构 / Agent 工程<br /><sub>System &amp; Agent Architecture</sub> | `#435A84` | `#EDF1F7` | 低饱和青石蓝 · 冷静通透的工程拓扑感 |
| **`terracotta-copper`** | 评测归因 / 信号与硬件<br /><sub>Eval Diagnostics &amp; Signals</sub> | `#A4523B` | `#F8EEEA` | 陶土赤铜 · 高辨识度的实验告警与归因对比 |

- **暖调纸本阶梯（Warm Paper Ramp）**：`#FAF9F5`（主画布）→ `#F5F0E8`（柔面）→ `#EFE9DE`（凹槽），代码块采用暖黑曜石 `#181715` 与 6 层暖褐阴影。
- **物理光影与弹簧编排（Optical &amp; Spring Choreography）**：全局指针追踪镜面微光边框（`useFlashlightTracker`）、5 段渐进式顶栏模糊、非同步环境光缓慢漂移，以及在 `[data-interactive-zone="true"]` 内自动锁平防误触的 3D 弹簧舞台（`LuminousStage`）。

---

## 📊 20-Document Evaluation & Repository Map · 20 篇基准评测与仓库导航

### 20 篇跨领域技术文档评测对照 · 20-Document Benchmark Summary

评测语料库 [`eval/corpus_20.json`](eval/corpus_20.json) 涵盖算法论文、系统架构、推荐策略与 AI 评测等 20 篇高密度文档，评测脚本 [`eval/run_eval.py`](eval/run_eval.py) 支持离线 `--dry-run` 确定性验证与 `--live` 实测：

| 方案 · Approach | 端到端有效编译通过率<br /><sub>Valid Compile Pass Rate</sub> | 典型失效模式对比<br /><sub>Key Reliability Difference</sub> |
| :--- | :---: | :--- |
| **Raw LLM Free-Form HTML**<br /><sub>无约束直出网页基线</sub> | `55%` (11 / 20) | 未定义变量报错、公式语法损坏、缩放布局溢出、虚构指标<br /><sub>Runtime JS crashes, broken formulas, layout collapse, hallucinated scores.</sub> |
| **ConceptPlay DSL (Single-Shot)**<br /><sub>受控 DSL 单次生成</sub> | `85%` (17 / 20) | 偶发参数名错配、锚点格式差异（`§1` vs `p1`）或 `Math.` 前缀<br /><sub>Occasional param mismatch, anchor format drift, or <code>Math.*</code> prefix.</sub> |
| **ConceptPlay 2.0 (Dual-Verified + Auto-Fix)**<br /><sub>双层确定性校验 + 自愈闭环</sub> | **`100%` (20 / 20)** | 确定性 AST + 离屏渲染探针拦截并定向自愈，零运行异常交付<br /><sub>Deterministic AST + offscreen probe + targeted Auto-Fix yields zero-crash delivery.</sub> |

### 仓库目录导航 · Repository Structure

```text
concept-play/
├── .agents/skills/conceptplay-aesthetic/   # 外置审美与动效规范技能包 (OKLCH / 光影动效 / 840×460 沙盒契约)
├── docs/                                   # GitHub 展示视觉资产 (暖调 SVG 架构图 + 5 张 Retina 实拍截图)
├── frontend/                               # React 19 + TypeScript + Vite 6 + Tailwind v4 + Motion + Vitest
│   └── src/
│       ├── schema/dsl.ts                   # 2.0 DSL 类型、零 eval() 安全公式求值器与 AST 语义校验器
│       ├── compiler/
│       │   ├── clientCompiler.ts           # Gemini 4 双轨编译器、503/429 指数退避、锚点/别名自愈与局部重编
│       │   └── sandboxProbe.ts             # 离屏 <iframe sandbox="allow-scripts"> 首帧渲染探针
│       ├── components/
│       │   ├── BespokeSandboxBlock.tsx     # 840×460 零 XSS 隔离实验舱宿主与 60fps postMessage 同步
│       │   ├── CompileModal.tsx            # 双轨编译剧场（轨道 A API 直连 + 轨道 B 免 Key 旗舰桥接）
│       │   ├── PipelineInspector.tsx       # 编译链路耗时、模型切换与自愈日志透视抽屉
│       │   └── primitives/                 # 指针微光、3D 弹簧舞台、触感滑块、双向原文溯源抽屉
│       ├── presets/index.ts                # 3 篇零延迟旗舰预置专题 (LoRA / BoardGame Ark / TEMPEST)
│       └── exporter/htmlExporter.ts        # 一键零依赖单文件离线 .html 导出器
├── backend/                                # Python 3.11 + FastAPI + Python AST 校验器 + Pytest
│   ├── app.py                              # FastAPI 后端编译服务入口
│   ├── validator.py                        # Python AST 安全公式与 2.0 DSL 校验器
│   └── tests/test_validator.py             # 后端确定性校验单元测试
└── eval/                                   # 20 篇跨领域技术文档评测集与自动化评测脚本
    ├── corpus_20.json
    └── run_eval.py
```

---

## 🚀 Quick Start & Verification · 本地运行与测试复现

```powershell
# 1. 前端本地开发、单元测试 (12/12) 与生产构建
# Frontend dev server, Vitest unit suite (12/12) & production build
cd frontend
npm install
npx vitest run
npm run build
npm run dev

# 2. 后端 Python AST 单元测试 (2/2) 与 20 篇评测集离线校验
# Backend Python AST tests (2/2) & 20-doc Eval dry-run
cd ..
pip install -r backend/requirements.txt
python -m pytest backend/tests
python eval/run_eval.py --dry-run
```

---

<div align="center">
  <p>
    Built with craft by <a href="https://github.com/KellanZhuo"><strong>Kellan Zhuo (卓凯珩)</strong></a> ·
    <a href="https://kellanzhuo.github.io/concept-play/"><strong>Live Interactive Demo ↗</strong></a>
  </p>
</div>
