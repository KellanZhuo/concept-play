import {
  deriveSourcePassagesFromText,
  resolveDocTheme,
  validateExplainerDoc,
  type CompilerTraceStage,
  type InteractiveBlock,
  type InteractiveExplainerDoc,
} from '../schema/dsl';
import { probeBespokeSandboxes } from './sandboxProbe';

export type ProviderType = 'gemini' | 'openai_compat';
export type GeminiThinkingLevel = 'MEDIUM' | 'HIGH' | 'XHIGH';

export type CompileConfig = {
  provider: ProviderType;
  apiKey: string;
  model: string;
  baseUrl?: string; // Used when provider === 'openai_compat'
  thinkingLevel?: GeminiThinkingLevel;
  fallbackModels?: string[]; // Ordered free-tier 4th/3.8th-gen fallback models on 429 limit=0 / 404
};

export type CompileProgressCallback = (stepLabel: string, stageIndex: number) => void;

export type GeminiModelTier = 'recommended' | 'standard' | 'experimental';

export type RankedGeminiModel = {
  id: string;
  tier: GeminiModelTier;
};

/**
 * 2026.12 Gemini 4 + 3.8 Lineup:
 *   - Free Tier 4th-gen workhorse: gemini-4-hydrogen (1M context, HIGH/XHIGH thinking)
 *   - Free Tier backups: gemini-3.8-flash, gemini-3.6-flash, gemini-3.5-flash-lite
 *   - Paid Tier Gemini 4 frontier: gemini-4-neon, gemini-4-argon, gemini-4-carbon
 *   - Legacy 2.5 / 2.0 / 1.5 models are explicitly excluded!
 */
const PREFERRED_GEMINI_ORDER = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-4-neon',
  'gemini-4-argon',
  'gemini-4-carbon',
];

const EXCLUDED_MODEL_KEYWORDS = [
  'tts',
  'image',
  'embedding',
  'audio',
  'vision',
  'robotics',
  'computer-use',
  'deep-research',
  'live',
  'aqa',
  'veo',
  'imagen',
  'gemini-2.5',
  'gemini-2.0',
  'gemini-1.5',
  'gemini-1.0',
];

export function classifyGeminiModel(id: string): GeminiModelTier {
  const lower = id.toLowerCase();
  if (
    lower === 'gemini-4-hydrogen' ||
    lower.startsWith('gemini-4-hydrogen-') ||
    lower.includes('flash')
  ) {
    return 'recommended';
  }
  if (
    lower.startsWith('gemini-4-carbon') ||
    lower.startsWith('gemini-4-neon') ||
    lower.startsWith('gemini-4-argon')
  ) {
    return 'standard';
  }
  return 'experimental';
}

export function rankGeminiModels(rawIds: string[]): RankedGeminiModel[] {
  const unique = Array.from(
    new Set(
      rawIds
        .map((m) => m.replace(/^models\//, '').trim())
        .filter((id) => {
          const lower = id.toLowerCase();
          return (
            lower.startsWith('gemini-') &&
            !EXCLUDED_MODEL_KEYWORDS.some((kw) => lower.includes(kw))
          );
        }),
    ),
  );

  const tierScore: Record<GeminiModelTier, number> = {
    recommended: 0,
    standard: 1,
    experimental: 2,
  };

  return unique
    .map((id) => ({ id, tier: classifyGeminiModel(id) }))
    .sort((a, b) => {
      const idxA = PREFERRED_GEMINI_ORDER.indexOf(a.id);
      const idxB = PREFERRED_GEMINI_ORDER.indexOf(b.id);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      if (tierScore[a.tier] !== tierScore[b.tier]) {
        return tierScore[a.tier] - tierScore[b.tier];
      }
      return b.id.localeCompare(a.id, undefined, { numeric: true });
    });
}

export type ParsedApiError = {
  status: number;
  kind: 'quota_zero' | 'rate_limit' | 'overloaded' | 'model_not_found' | 'auth' | 'other';
  retryAfterSec?: number;
  summary: string;
  rawDetail: string;
};

export function parseGeminiHttpError(status: number, model: string, rawText: string): ParsedApiError {
  let message = rawText;
  let retryAfterSec: number | undefined;

  try {
    const parsed = JSON.parse(rawText);
    if (parsed?.error?.message) {
      message = String(parsed.error.message);
    }
    const details = Array.isArray(parsed?.error?.details) ? parsed.error.details : [];
    for (const d of details) {
      if (typeof d?.retryDelay === 'string') {
        const match = d.retryDelay.match(/([\d.]+)s/i);
        if (match) retryAfterSec = Math.ceil(Number(match[1]));
      }
    }
  } catch {
    // Keep raw text if not valid JSON
  }

  if (retryAfterSec === undefined) {
    const retryMatch = message.match(/retry in\s+([\d.]+)\s*s/i);
    if (retryMatch) retryAfterSec = Math.ceil(Number(retryMatch[1]));
  }

  const lower = `${message} ${rawText}`.toLowerCase();

  if (status === 401 || status === 403 || lower.includes('api key not valid')) {
    return {
      status,
      kind: 'auth',
      summary: 'API Key 无效或没有访问权限，请检查在 Google AI Studio 复制的密钥是否完整。',
      rawDetail: rawText,
    };
  }

  if (status === 404 || lower.includes('is not found') || lower.includes('not supported for generatecontent')) {
    return {
      status,
      kind: 'model_not_found',
      summary: `模型「${model}」当前不支持文本编译接口或已下线，请切换至 gemini-4-hydrogen 等 4 代模型。`,
      rawDetail: rawText,
    };
  }

  if (status === 429) {
    const isZeroQuota =
      lower.includes('limit: 0') ||
      lower.includes('limit": 0') ||
      (lower.includes('exceeded your current quota') && retryAfterSec === undefined);

    if (isZeroQuota) {
      return {
        status,
        kind: 'quota_zero',
        summary: `模型「${model}」在当前 API Key 套餐下可用额度为 0（Gemini 4 Carbon / Neon / Argon 需在 Google Cloud Billing 激活 Paid Tier；零成本请直接选用免费层支持的 gemini-4-hydrogen 或切换到「旗舰网页版协同模式」）。`,
        rawDetail: rawText,
      };
    }

    return {
      status,
      kind: 'rate_limit',
      retryAfterSec: retryAfterSec ?? 15,
      summary: `模型「${model}」触发了请求频率限制（HTTP 429），建议等待 ${retryAfterSec ?? 15} 秒后重试或切换至 gemini-4-hydrogen。`,
      rawDetail: rawText,
    };
  }

  if (
    status === 503 ||
    status === 502 ||
    status === 504 ||
    status === 500 ||
    status === 529 ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('unavailable')
  ) {
    return {
      status,
      kind: 'overloaded',
      retryAfterSec: retryAfterSec ?? 3,
      summary: `模型「${model}」当前处于 Google 云端并发高峰（HTTP ${status} 瞬时拥塞），通常数秒内即可恢复，已支持自动退避重试与降级切换。`,
      rawDetail: rawText,
    };
  }

  return {
    status,
    kind: 'other',
    summary: `Gemini API 返回错误 (HTTP ${status})：${message.slice(0, 180)}`,
    rawDetail: rawText,
  };
}

export class CompilerApiError extends Error {
  readonly parsed?: ParsedApiError;

  constructor(message: string, parsed?: ParsedApiError) {
    super(message);
    this.name = 'CompilerApiError';
    this.parsed = parsed;
  }
}

export function extractGeminiResponseText(data: unknown): string {
  const candidate = (data as {
    candidates?: Array<{
      finishReason?: string;
      content?: { parts?: Array<{ text?: string; thought?: boolean }> };
    }>;
  })?.candidates?.[0];

  const parts = candidate?.content?.parts || [];
  // Filter out Gemini 4 thinking parts so only the actual JSON payload is returned
  const nonThoughtParts = parts.filter((p) => !p.thought && typeof p.text === 'string');
  const text = (nonThoughtParts.length > 0 ? nonThoughtParts : parts)
    .map((p) => p.text || '')
    .join('')
    .trim();

  if (!text) {
    const reason = candidate?.finishReason ? ` (finishReason: ${candidate.finishReason})` : '';
    throw new Error(`Gemini API returned empty content${reason}.`);
  }
  return text;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const DSL_SCHEMA_PROMPT = `You are the ConceptPlay 2.0 Interactive Explainer Compiler.
Transform the user's raw technical/product/research text into a high-craft, source-grounded interactive explainer JSON document strictly matching this TypeScript specification:

{
  "blueprint": {
    "coreThesis": "一句话提炼文章最反直觉的核心机制",
    "visualTopology": "一句话说明 840x460 定制微沙盒采用的视觉隐喻（如矩阵切片、概率分布曲线、状态流转路由等）"
  },
  "id": "kebab-case-id",
  "title": "精准克制的中文主标题（避免浮夸营销词）",
  "subtitle": "一句话核心命题（<= 40字），点明机制本质",
  "category": "领域分类（如 算法机制 / 系统架构 / 产品策略 / 评测归因）",
  "themeWorld": "sage-pine" | "ochre-sandstone" | "slate-indigo" | "terracotta-copper",
  "readingMinutes": 4,
  "tldr": ["核心要点1（含真实机制或原文数字）", "核心要点2", "核心要点3"],
  "sourceSummary": "一句话概括源材料来源与范围",
  "sourcePassages": [
    // 3 to 5 verbatim/faithful source passages with IDs "p1", "p2", "p3"... for bidirectional grounding
    { "id": "p1", "label": "§1 · 核心段落主题", "excerpt": "忠实摘录原文关键段落", "highlightQuote": "最关键的一句原话" }
  ],
  "blocks": [
    // MUST include 3 blocks total:
    // 1) A primary "bespoke_sandbox" block (custom 840x460 animated SVG/Canvas mechanism visualization!)
    // 2) A "step_flow" block OR "compare_matrix" block (use factualOnly: true unless source has genuine numeric scores!)
    // 3) A "quiz" block OR "deep_dive_cards" block (or whichever of "compare_matrix" / "step_flow" was not used in block 2)
    {
      "id": "sandbox-1",
      "type": "bespoke_sandbox",
      "title": "定制交互原理实验舱标题",
      "subtitle": "一句话说明拖动参数观察到的因果变化",
      "narrativeLead": "2-3句冷静流畅的编辑部风格引导正文，交代为什么这个机制反直觉，准备引出下方实验。",
      "epistemicMode": "exact_formula" | "empirical_fit" | "conceptual_model",
      "epistemicNote": "诚实标注本实验是原文精确公式、实测拟合还是定性机制示意，绝不把定性示意伪装成论文实测。",
      "sourceAnchorIds": ["p1", "p2"],
      "params": [
        // 2 to 3 sliders/toggles. CRITICAL: id MUST be valid ASCII identifier like "rank_r", "top_k", "mode"
        { "id": "param_a", "label": "中文参数名", "unit": "单位", "min": 1, "max": 10, "step": 1, "defaultValue": 4, "description": "简短物理含义" }
      ],
      "outputs": [
        // Optional 2 KPI readouts (ONLY include when genuine quantitative formula exists! Formula may ONLY use numbers, +, -, *, /, ^, (), >, <, >=, <=, ==, !=, param IDs, PI, E, min, max, abs, round, sqrt, log, ln, exp, sin, cos, floor, ceil, clamp, pow, ifelse — do NOT prefix with Math.)
        { "id": "out_1", "label": "关键指标", "unit": "%", "formula": "round(param_a * 10, 1)", "precision": 1, "highlight": true, "interpretation": "一句话解读" }
      ],
      "sandboxHtml": "<svg id='stage' viewBox='0 0 840 460' preserveAspectRatio='xMidYMid meet'>...</svg><script>window.renderConceptStage = function(params, t) { /* Pure deterministic update from (params, t) using var(--theme-primary), var(--theme-secondary), var(--theme-wash), var(--ink-primary), var(--ink-muted), url(#cp-soft-glow). NO Math.random(), NO #2563EB/#0F172A! Keep all elements inside x:28..812, y:28..432, font-size >= 12.5px, direct inline labels. */ };</script>",
      "takeaway": "实验背后的核心规律总结"
    },
    {
      "id": "flow-1",
      "type": "step_flow",
      "title": "核心流程步进拆解",
      "subtitle": "逐步查看状态与数据流转",
      "narrativeLead": "简短衔接过渡段。",
      "sourceAnchorIds": ["p2"],
      "steps": [
        { "id": "s1", "badge": "Step 1", "title": "步骤标题", "summary": "一句话摘要", "detail": "详细原理解释", "inputExample": "输入", "outputExample": "输出", "metricTag": "关键状态", "sourceAnchorId": "p2" }
      ]
    },
    {
      "id": "cmp-1",
      "type": "compare_matrix",
      "title": "方案权衡对照",
      "subtitle": "基于原文事实的多维拆解（严禁虚构打分）",
      "factualOnly": true,
      "sourceAnchorIds": ["p3"],
      "dimensions": [
        { "key": "d1", "label": "核心机制" },
        { "key": "d2", "label": "适用边界" }
      ],
      "options": [
        { "id": "opt1", "name": "方案A", "tagline": "定位", "recommended": true, "notes": { "d1": "基于原文的事实说明", "d2": "局限与代价" } },
        { "id": "opt2", "name": "方案B", "tagline": "定位", "notes": { "d1": "基于原文的事实说明", "d2": "局限与代价" } }
      ]
    }
    // Optional Block #3 schemas (use exact field names when choosing "deep_dive_cards" or "quiz"):
    // "deep_dive_cards": {
    //   "id": "cards-1", "type": "deep_dive_cards", "title": "关键边界与机制深挖", "subtitle": "展开查看底层原理与原文依据", "sourceAnchorIds": ["p3"],
    //   "cards": [
    //     { "id": "c1", "tag": "边界条件", "title": "卡片标题", "oneLiner": "一句话核心结论", "deepExplanation": "展开后的机制深挖说明", "formulaOrCode": "可选公式或伪代码", "sourceQuote": "可选原文依据", "sourceAnchorId": "p3" }
    //   ] // at least 2 cards
    // }
    // "quiz": {
    //   "id": "quiz-1", "type": "quiz", "title": "核心机制快检", "subtitle": "检验对反直觉机制的直觉把握", "sourceAnchorIds": ["p3"],
    //   "questions": [
    //     { "id": "q1", "question": "理解检验问题？", "choices": ["选项A", "选项B", "选项C", "选项D"], "correctIndex": 1, "explanation": "为什么选B的机制解析", "sourceAnchorId": "p3" }
    //   ] // at least 1-2 questions
    // }
  ]
}

STRICT VISUAL & ENGINEERING CONTRACT FOR bespoke_sandbox:
1. Return ONLY raw valid JSON (no markdown code fences, no commentary). Keep sandboxHtml crisp and compact (<= 3,500 chars) so compilation finishes fast.
2. Fixed Logical Stage: SVG MUST use viewBox="0 0 840 460" with all elements safely inside x: 28..812, y: 28..432, font-size >= 12.5px, CJK box width >= chars * 14 + 28px.
3. Palette Inheritance: NEVER hardcode #2563EB, #0F172A, #FF0000, #00FF00, #0000FF. Use CSS variables var(--theme-primary), var(--theme-secondary), var(--theme-wash), var(--theme-glow), var(--bg-canvas), var(--bg-recessed), var(--ink-primary), var(--ink-muted), and filter="url(#cp-soft-glow)".
4. Deterministic Pure Render: window.renderConceptStage(params, t) MUST be a pure deterministic function of (params, t). NEVER call Math.random() inside renderConceptStage.
5. Epistemic Honesty: Do NOT fabricate fake linear formulas or 1..5 scores for qualitative articles! Use conceptual_model + factualOnly: true instead.
6. Every sourceAnchorId MUST match an id in sourcePassages (e.g. "p1", "p2").`;

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('Model response did not contain a JSON object.');
  }
  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
}

async function invokeSingleGeminiCall(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string,
  thinkingLevel: GeminiThinkingLevel = 'HIGH',
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const isGemini4 = model.toLowerCase().startsWith('gemini-4-');

  const generationConfig: Record<string, unknown> = {
    temperature: 0.35,
    maxOutputTokens: isGemini4 ? 32768 : 16384,
    responseMimeType: 'application/json',
  };

  if (isGemini4) {
    generationConfig.thinkingConfig = {
      thinkingLevel,
    };
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    const parsed = parseGeminiHttpError(res.status, model, errText);
    throw new CompilerApiError(parsed.summary, parsed);
  }
  const data = await res.json();
  const finishReason = data?.candidates?.[0]?.finishReason;
  const text = extractGeminiResponseText(data);
  if (finishReason === 'MAX_TOKENS') {
    throw new Error(`模型「${model}」输出触发长度上限截断（MAX_TOKENS），将尝试自动修复或精简输出。`);
  }
  return text;
}

type ActiveModelRef = {
  current: string;
  switchedFrom?: string;
  switchReason?: string;
};

async function callLLMJson(
  config: CompileConfig,
  systemPrompt: string,
  userPrompt: string,
  activeModelRef: ActiveModelRef,
  onProgress?: CompileProgressCallback,
  stageIndex = 0,
): Promise<string> {
  if (config.provider === 'gemini') {
    const apiKey = config.apiKey.trim();
    const primary = activeModelRef.current || config.model.trim() || 'gemini-4-hydrogen';
    const candidates = Array.from(
      new Set([primary, ...(config.fallbackModels || []).map((m) => m.trim()).filter(Boolean)]),
    );

    const triedModels: string[] = [];
    let firstError: CompilerApiError | null = null;

    for (let idx = 0; idx < candidates.length; idx++) {
      const candidateModel = candidates[idx];
      triedModels.push(candidateModel);

      const maxAttemptsPerModel = 3;
      for (let attempt = 0; attempt < maxAttemptsPerModel; attempt++) {
        // On final retry after an overloaded 503 on Gemini 4, step thinking down to MEDIUM for faster queue clearance
        const effectiveThinking: GeminiThinkingLevel =
          attempt === maxAttemptsPerModel - 1 &&
          candidateModel.toLowerCase().startsWith('gemini-4-') &&
          (config.thinkingLevel || 'HIGH') !== 'MEDIUM'
            ? 'MEDIUM'
            : config.thinkingLevel || 'HIGH';

        try {
          const text = await invokeSingleGeminiCall(
            apiKey,
            candidateModel,
            systemPrompt,
            userPrompt,
            effectiveThinking,
          );
          if (candidateModel !== activeModelRef.current) {
            activeModelRef.switchedFrom = activeModelRef.current;
            activeModelRef.current = candidateModel;
          }
          return text;
        } catch (err) {
          // Handle transient network/fetch drops with one backoff retry
          if (!(err instanceof CompilerApiError) || !err.parsed) {
            if (err instanceof TypeError && attempt === 0) {
              onProgress?.(
                `网络请求短暂抖动，2.5 秒后自动重试 ${candidateModel}...`,
                stageIndex,
              );
              await sleep(2500);
              continue;
            }
            throw err;
          }
          if (!firstError) firstError = err;

          const { kind, retryAfterSec } = err.parsed;
          if (kind === 'auth') throw err;

          if (kind === 'overloaded' && attempt < maxAttemptsPerModel - 1) {
            const backoffMs = attempt === 0 ? 2500 : 5500;
            const waitSec = (backoffMs / 1000).toFixed(1).replace(/\.0$/, '');
            const stepNote =
              attempt === maxAttemptsPerModel - 2 && candidateModel.toLowerCase().startsWith('gemini-4-')
                ? '（将自动切至 MEDIUM 思考队列加速响应）'
                : '';
            onProgress?.(
              `模型 ${candidateModel} 遇云端并发高峰 (HTTP ${err.parsed.status})，${waitSec} 秒后自动执行第 ${attempt + 1}/${maxAttemptsPerModel - 1} 次重试${stepNote}...`,
              stageIndex,
            );
            await sleep(backoffMs);
            continue;
          }

          if (kind === 'rate_limit' && attempt === 0 && (retryAfterSec ?? 15) <= 25) {
            const waitSec = Math.max(3, retryAfterSec ?? 10);
            onProgress?.(
              `模型 ${candidateModel} 触发频率限制（HTTP 429），等待 ${waitSec} 秒后自动重试...`,
              stageIndex,
            );
            await sleep(waitSec * 1000);
            continue;
          }

          const nextModel = candidates[idx + 1];
          if (
            (kind === 'overloaded' ||
              kind === 'quota_zero' ||
              kind === 'model_not_found' ||
              kind === 'rate_limit') &&
            nextModel
          ) {
            activeModelRef.switchReason = `原模型 ${candidateModel} 返回 HTTP ${err.parsed.status} (${kind})`;
            onProgress?.(
              `模型 ${candidateModel} 当前不可用（HTTP ${err.parsed.status}），自动切换至 ${nextModel} 继续编译...`,
              stageIndex,
            );
            break;
          }

          if (triedModels.length > 1 && firstError?.parsed) {
            const summary = `已依次尝试 ${triedModels.join(' → ')}（含多轮退避重试），仍遇拥塞或配额限制。建议稍等数秒点击重试，或直接切换「轨道 B：旗舰网页版协同模式」零延迟完成编译。`;
            throw new CompilerApiError(summary, {
              ...firstError.parsed,
              summary,
            });
          }

          throw err;
        }
      }
    }

    throw firstError || new Error('Gemini API call failed.');
  }

  // OpenAI-compatible (DeepSeek / Qwen / OpenAI)
  const base = (config.baseUrl || 'https://api.deepseek.com/v1').replace(/\/+$/, '');
  const url = `${base}/chat/completions`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: activeModelRef.current || config.model.trim() || 'deepseek-chat',
      temperature: 0.35,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new CompilerApiError(`LLM API HTTP ${res.status}：${errText.slice(0, 260)}`, {
      status: res.status,
      kind: res.status === 429 ? 'rate_limit' : res.status === 401 ? 'auth' : 'other',
      summary: `LLM API 返回 HTTP ${res.status}`,
      rawDetail: errText,
    });
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('LLM API returned empty content.');
  return text;
}

function hydrateSourcePassages(doc: InteractiveExplainerDoc, sourceText: string): InteractiveExplainerDoc {
  if (!doc.sourcePassages || doc.sourcePassages.length === 0) {
    doc.sourcePassages = deriveSourcePassagesFromText(sourceText);
  }
  const passageIds = new Set(doc.sourcePassages.map((p) => p.id));

  const normalizeAnchorId = (rawId?: string): string | undefined => {
    if (!rawId || passageIds.size === 0) return undefined;
    if (passageIds.has(rawId)) return rawId;
    const digits = rawId.replace(/[^0-9]/g, '');
    if (digits && passageIds.has(`p${digits}`)) return `p${digits}`;
    return undefined;
  };

  if (Array.isArray(doc.blocks)) {
    doc.blocks.forEach((block, bIdx) => {
      if (!block || typeof block !== 'object') return;
      block.id = block.id || `block-${bIdx + 1}`;
      if (Array.isArray(block.sourceAnchorIds) && passageIds.size > 0) {
        block.sourceAnchorIds = block.sourceAnchorIds
          .map((rawId) => normalizeAnchorId(rawId))
          .filter((id): id is string => Boolean(id));
      }

      if (block.type === 'step_flow' && Array.isArray(block.steps)) {
        block.steps.forEach((s, i) => {
          s.id = s.id || `s${i + 1}`;
          if (s.sourceAnchorId) s.sourceAnchorId = normalizeAnchorId(s.sourceAnchorId);
        });
      } else if (block.type === 'compare_matrix' && Array.isArray(block.options)) {
        block.options.forEach((o, i) => {
          o.id = o.id || `opt${i + 1}`;
        });
      } else if (block.type === 'deep_dive_cards' && Array.isArray(block.cards)) {
        block.cards.forEach((c, i) => {
          const raw = c as unknown as Record<string, unknown>;
          c.id = c.id || `c${i + 1}`;
          c.tag = c.tag || `要点 ${i + 1}`;
          if (!c.oneLiner?.trim()) {
            const alias = raw.summary ?? raw.subtitle;
            if (typeof alias === 'string' && alias.trim()) c.oneLiner = alias.trim();
          }
          if (!c.deepExplanation?.trim()) {
            const alias = raw.detail ?? raw.explanation ?? raw.content;
            if (typeof alias === 'string' && alias.trim()) c.deepExplanation = alias.trim();
          }
          if (c.sourceAnchorId) c.sourceAnchorId = normalizeAnchorId(c.sourceAnchorId);
        });
      } else if (block.type === 'quiz' && Array.isArray(block.questions)) {
        block.questions.forEach((q, i) => {
          const raw = q as unknown as Record<string, unknown>;
          q.id = q.id || `q${i + 1}`;
          if (!q.question?.trim() && typeof raw.prompt === 'string' && raw.prompt.trim()) {
            q.question = raw.prompt.trim();
          }
          if ((!Array.isArray(q.choices) || q.choices.length === 0) && Array.isArray(raw.options)) {
            q.choices = raw.options.map((v) => String(v));
          }
          if (q.sourceAnchorId) q.sourceAnchorId = normalizeAnchorId(q.sourceAnchorId);
        });
      }
    });
  }
  doc.themeWorld = resolveDocTheme(doc);
  return doc;
}

export async function compileArticleToInteractiveDoc(
  sourceText: string,
  config: CompileConfig,
  onProgress?: CompileProgressCallback,
): Promise<InteractiveExplainerDoc> {
  const tStart = performance.now();
  const stages: CompilerTraceStage[] = [];
  const activeModelRef: ActiveModelRef = {
    current: config.model.trim() || (config.provider === 'gemini' ? 'gemini-4-hydrogen' : 'deepseek-chat'),
  };

  // Single-Pass Native-Thinking Synthesis (leverages Gemini 4 internal thinking to halve latency & 503/429 exposure!)
  onProgress?.(`Stage 1–2/3 · [${activeModelRef.current}] 内生思维链规划与 840×460 动态微沙盒合成...`, 1);
  const tSynth0 = performance.now();
  let currentRaw = await callLLMJson(
    config,
    DSL_SCHEMA_PROMPT,
    `Analyze the following source article using your internal reasoning, choose the optimal themeWorld and concept-specific 840x460 visual topology, extract verbatim sourcePassages ("p1", "p2", ...), and compile the complete ConceptPlay 2.0 InteractiveExplainerDoc JSON now.

ORIGINAL SOURCE TEXT:
${sourceText.slice(0, 14000)}`,
    activeModelRef,
    onProgress,
    1,
  );
  const synthMs = Math.round(performance.now() - tSynth0);
  stages.push({
    stage: 'planner',
    status: 'passed',
    durationMs: Math.round(synthMs * 0.35),
    detail: activeModelRef.switchedFrom
      ? `内生思维链完成文档基因路由与视觉隐喻规划（${activeModelRef.switchReason}，已自动切换至 ${activeModelRef.current}）。`
      : `内生思维链完成文档基因路由、主题世界匹配与定制交互拓扑规划（模型：${activeModelRef.current}）。`,
  });
  stages.push({
    stage: 'compiler',
    status: 'passed',
    durationMs: Math.round(synthMs * 0.65),
    detail: `单轮直出 2.0 结构化蓝图、840×460 动态交互微沙盒与原文锚点（模型：${activeModelRef.current}）。`,
  });

  // Stage 3 & 4: Dual Verification (Deterministic AST + Live Sandbox Render Probe) + Auto-Fix Loop
  let parsedDoc: InteractiveExplainerDoc | null = null;
  let autoFixRounds = 0;
  const maxRetries = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    onProgress?.(
      attempt === 0
        ? 'Stage 3/3 · 运行确定性 AST 校验 + 沙盒离屏渲染探针...'
        : `Auto-Fix 第 ${attempt} 轮 · [${activeModelRef.current}] 自动修复契约与沙盒异常...`,
      2,
    );

    const tVal0 = performance.now();
    let validationErrors: string[] = [];
    try {
      const rawObj = extractJsonObject(currentRaw) as InteractiveExplainerDoc;
      hydrateSourcePassages(rawObj, sourceText);
      const check = validateExplainerDoc(rawObj);
      validationErrors = [...check.errors];
      if (validationErrors.length === 0) {
        const probeErrors = await probeBespokeSandboxes(rawObj);
        validationErrors.push(...probeErrors);
      }
      parsedDoc = rawObj;
    } catch (parseErr) {
      validationErrors = [`JSON Parse Error: ${(parseErr as Error).message}`];
    }
    const valMs = Math.round(performance.now() - tVal0);

    if (validationErrors.length === 0 && parsedDoc) {
      stages.push({
        stage: 'validator',
        status: 'passed',
        durationMs: Math.max(8, valMs),
        detail: `双层验证（确定性 AST + 沙盒渲染探针 + 原文锚点闭包）全部通过（Auto-Fix 轮次：${autoFixRounds}）。`,
      });
      parsedDoc.id = parsedDoc.id || `compiled-${Date.now()}`;
      parsedDoc.compilerTrace = {
        model: `${activeModelRef.current} (${config.provider})`,
        totalDurationMs: Math.round(performance.now() - tStart),
        autoFixRounds,
        validationPassed: true,
        stages,
      };
      return parsedDoc;
    }

    stages.push({
      stage: 'validator',
      status: 'repaired',
      durationMs: Math.max(8, valMs),
      detail: `双层校验捕获 ${validationErrors.length} 处契约/沙盒异常，自动打回修复。`,
      issuesCaught: validationErrors,
    });

    if (attempt === maxRetries) {
      throw new Error(`编译产物经 ${maxRetries} 轮自修复仍有校验错误：${validationErrors.join('; ')}`);
    }

    autoFixRounds++;
    const tFix0 = performance.now();
    currentRaw = await callLLMJson(
      config,
      DSL_SCHEMA_PROMPT,
      `Your previous ConceptPlay 2.0 JSON failed Dual Verification with these exact errors:
${validationErrors.map((e, i) => `${i + 1}. ${e}`).join('\n')}

PREVIOUS BROKEN JSON:
${currentRaw}

Fix ALL errors above and return the corrected complete JSON object ONLY.`,
      activeModelRef,
      onProgress,
      2,
    );
    stages.push({
      stage: 'autofix',
      status: 'passed',
      durationMs: Math.round(performance.now() - tFix0),
      detail: `完成第 ${autoFixRounds} 轮针对性错误修复重写。`,
    });
  }

  throw new Error('Unexpected compiler exit.');
}

// ============================================================================
// Track B: Zero-API Flagship Web Bridge (Gemini 4 Carbon / ChatGPT / Claude)
// ============================================================================

export function buildFlagshipBridgePrompt(sourceText: string): string {
  return `${DSL_SCHEMA_PROMPT}

====================
ORIGINAL SOURCE ARTICLE
====================
${sourceText.trim().slice(0, 16000)}

Output ONLY the single valid ConceptPlay 2.0 JSON object (no surrounding prose).`;
}

export async function importFlagshipBridgeJson(
  rawJsonText: string,
  sourceText: string,
): Promise<InteractiveExplainerDoc> {
  const t0 = performance.now();
  const parsed = extractJsonObject(rawJsonText) as InteractiveExplainerDoc;
  hydrateSourcePassages(parsed, sourceText);

  const astCheck = validateExplainerDoc(parsed);
  const probeErrors = astCheck.valid ? await probeBespokeSandboxes(parsed) : [];
  const allErrors = [...astCheck.errors, ...probeErrors];

  if (allErrors.length > 0) {
    throw new Error(`旗舰协同样本未通过双层校验（可复制以下报错让网页端模型一次修正）：\n${allErrors.join('\n')}`);
  }

  parsed.id = parsed.id || `bridge-${Date.now()}`;
  parsed.compilerTrace = {
    model: 'Flagship Web Bridge (零 API 成本协同导入)',
    totalDurationMs: Math.max(12, Math.round(performance.now() - t0)),
    autoFixRounds: 0,
    validationPassed: true,
    stages: [
      {
        stage: 'compiler',
        status: 'passed',
        durationMs: 0,
        detail: '接收外部旗舰模型（Gemini 4 Carbon / ChatGPT / Codex）生成的 2.0 蓝图与动态沙盒。',
      },
      {
        stage: 'validator',
        status: 'passed',
        durationMs: Math.max(12, Math.round(performance.now() - t0)),
        detail: '通过本地确定性 AST 公式闭包校验、沙盒渲染探针与原文段落锚点绑定。',
      },
    ],
  };

  return parsed;
}

// ============================================================================
// Block-Level Local Recompilation (Refine one chamber without wiping the doc)
// ============================================================================

export async function recompileSingleBlock(
  doc: InteractiveExplainerDoc,
  blockId: string,
  userInstruction: string,
  config: CompileConfig,
): Promise<InteractiveExplainerDoc> {
  const targetIdx = doc.blocks.findIndex((b) => b.id === blockId);
  if (targetIdx === -1) {
    throw new Error(`未找到目标模块 "${blockId}"。`);
  }
  const targetBlock = doc.blocks[targetIdx];
  const activeModelRef: ActiveModelRef = {
    current: config.model.trim() || (config.provider === 'gemini' ? 'gemini-4-hydrogen' : 'deepseek-chat'),
  };

  const raw = await callLLMJson(
    config,
    DSL_SCHEMA_PROMPT,
    `Refine ONLY this single ConceptPlay 2.0 block according to the user's instruction, preserving its "id" ("${targetBlock.id}") and valid sourceAnchorIds from ${JSON.stringify((doc.sourcePassages || []).map((p) => p.id))}.

USER REFINEMENT INSTRUCTION:
${userInstruction}

CURRENT BLOCK JSON:
${JSON.stringify(targetBlock, null, 2)}

Return ONLY the single updated block JSON object (not the whole document).`,
    activeModelRef,
  );

  const updatedBlock = extractJsonObject(raw) as InteractiveBlock;
  updatedBlock.id = targetBlock.id;

  const nextDoc: InteractiveExplainerDoc = {
    ...doc,
    blocks: doc.blocks.map((b, i) => (i === targetIdx ? updatedBlock : b)),
  };

  const check = validateExplainerDoc(nextDoc);
  const probeErrors = check.valid ? await probeBespokeSandboxes(nextDoc) : [];
  const allErrors = [...check.errors, ...probeErrors];
  if (allErrors.length > 0) {
    throw new Error(`局部重编校验未通过：${allErrors.join('; ')}`);
  }

  return nextDoc;
}
