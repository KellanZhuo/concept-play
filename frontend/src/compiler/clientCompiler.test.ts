import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildFlagshipBridgePrompt,
  compileArticleToInteractiveDoc,
  extractGeminiResponseText,
  importFlagshipBridgeJson,
  parseGeminiHttpError,
  rankGeminiModels,
} from './clientCompiler';

const SAMPLE_SANDBOX_HTML = `<svg id="stage" viewBox="0 0 840 460" preserveAspectRatio="xMidYMid meet">
  <rect x="48" y="60" width="220" height="120" rx="14" fill="var(--theme-wash)" stroke="var(--theme-primary)" />
  <text x="80" y="124" font-size="14" fill="var(--ink-primary)">LoRA Matrix</text>
</svg>
<script>
  window.renderConceptStage = function(params, t) {
    var rect = document.querySelector('#stage rect');
    if (rect) rect.setAttribute('opacity', String(0.85 + 0.1 * Math.sin(t)));
  };
</script>`;

describe('Gemini 4 Dual-Track compiler, ranking & 2.0 sandbox resilience', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ranks gemini-4-hydrogen first, excludes legacy 2.5/2.0 models, and classifies 4th-gen paid frontier models cleanly', () => {
    const ranked = rankGeminiModels([
      'models/gemini-2.5-flash',
      'models/gemini-2.0-flash',
      'models/gemini-4-carbon',
      'models/gemini-4-neon',
      'models/gemini-4-hydrogen',
      'models/gemini-3.8-flash',
      'models/gemini-4-live',
      'models/gemini-3.5-flash-lite',
    ]);

    expect(ranked.map((m) => m.id)).toEqual([
      'gemini-4-hydrogen',
      'gemini-3.8-flash',
      'gemini-3.5-flash-lite',
      'gemini-4-neon',
      'gemini-4-carbon',
    ]);
    expect(ranked[0].tier).toBe('recommended');
    expect(ranked.find((m) => m.id === 'gemini-4-carbon')?.tier).toBe('standard');
    expect(ranked.some((m) => m.id.includes('2.5') || m.id.includes('2.0'))).toBe(false);
  });

  it('distinguishes HTTP 429 zero-quota vs transient rate-limit with retryDelay', () => {
    const zeroQuota = parseGeminiHttpError(
      429,
      'gemini-4-neon',
      JSON.stringify({
        error: {
          code: 429,
          message:
            'You exceeded your current quota, please check your plan and billing details. Quota exceeded for metric: generate_content_free_tier_requests, limit: 0',
        },
      }),
    );
    expect(zeroQuota.kind).toBe('quota_zero');
    expect(zeroQuota.summary).toContain('gemini-4-hydrogen');

    const rateLimited = parseGeminiHttpError(
      429,
      'gemini-4-hydrogen',
      JSON.stringify({
        error: {
          code: 429,
          message: 'Resource exhausted. Please retry in 12.4s.',
          details: [{ '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '13s' }],
        },
      }),
    );
    expect(rateLimited.kind).toBe('rate_limit');
    expect(rateLimited.retryAfterSec).toBe(13);
  });

  it('extracts non-thought JSON text from Gemini 4 thinking responses', () => {
    const text = extractGeminiResponseText({
      candidates: [
        {
          finishReason: 'STOP',
          content: {
            parts: [
              { thought: true, text: 'Internal reasoning chain...' },
              { text: '{"ok": true}' },
            ],
          },
        },
      ],
    });
    expect(text).toBe('{"ok": true}');
  });

  it('auto-falls back from 429 zero-quota neon to gemini-4-hydrogen with thinkingConfig and validates 2.0 bespoke_sandbox', async () => {
    const validDoc = {
      id: 'fallback-v2-doc',
      title: '自动降级与 2.0 沙盒编译测试',
      subtitle: '验证 429 容错切换与 840×460 动态微沙盒',
      category: '算法机制',
      themeWorld: 'sage-pine',
      readingMinutes: 3,
      tldr: ['要点一', '要点二'],
      sourceSummary: '测试 2.0 架构闭环',
      sourcePassages: [
        { id: 'p1', label: '§1 · 核心机制', excerpt: '原文摘录片段，验证双向锚点绑定。' },
      ],
      blocks: [
        {
          id: 'sb-1',
          type: 'bespoke_sandbox',
          title: '定制矩阵动态沙盒',
          subtitle: '固定 840×460 画布验证',
          epistemicMode: 'exact_formula',
          sourceAnchorIds: ['p1'],
          params: [
            { id: 'r', label: '秩 r', unit: '', min: 1, max: 16, step: 1, defaultValue: 4 },
          ],
          outputs: [
            { id: 'params', label: '参数量', unit: '个', formula: '202 * r', precision: 0 },
          ],
          sandboxHtml: SAMPLE_SANDBOX_HTML,
          takeaway: '低秩参数量随 r 线性增长。',
        },
        {
          id: 'cmp-1',
          type: 'compare_matrix',
          title: '事实对照表',
          subtitle: '无虚构打分',
          factualOnly: true,
          sourceAnchorIds: ['p1'],
          dimensions: [
            { key: 'd1', label: '机制' },
            { key: 'd2', label: '代价' },
          ],
          options: [
            { id: 'a', name: 'LoRA', tagline: '低秩旁路', notes: { d1: '冻结基座', d2: '需选秩 r' } },
            { id: 'b', name: '全量微调', tagline: '更新全部权重', notes: { d1: '全参梯度', d2: '显存占用高' } },
          ],
        },
      ],
    };

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes('gemini-4-neon')) {
        return new Response(
          JSON.stringify({
            error: {
              code: 429,
              message: 'You exceeded your current quota, limit: 0',
            },
          }),
          { status: 429 },
        );
      }
      // Verify Gemini 4 passes thinkingConfig and 32768 maxOutputTokens in single-pass synthesis
      const body = JSON.parse(String(init?.body || '{}'));
      expect(body.generationConfig.maxOutputTokens).toBe(32768);
      expect(body.generationConfig.thinkingConfig.thinkingLevel).toBe('HIGH');

      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: 'STOP',
              content: { parts: [{ text: JSON.stringify(validDoc) }] },
            },
          ],
        }),
        { status: 200 },
      );
    });

    vi.stubGlobal('fetch', fetchMock);

    const doc = await compileArticleToInteractiveDoc(
      '这是一段用于测试 ConceptPlay 2.0 自动容错切换与 840×460 动态微沙盒验证逻辑的技术文章正文，长度超过六十个字符。',
      {
        provider: 'gemini',
        apiKey: 'AIzaSyTestKey12345678901234567890',
        model: 'gemini-4-neon',
        thinkingLevel: 'HIGH',
        fallbackModels: ['gemini-4-hydrogen', 'gemini-3.8-flash'],
      },
    );

    expect(doc.id).toBe('fallback-v2-doc');
    expect(doc.compilerTrace?.model).toBe('gemini-4-hydrogen (gemini)');
    expect(doc.compilerTrace?.stages[0].detail).toContain('gemini-4-hydrogen');
  });

  it('builds a complete Flagship Web Bridge prompt and validates imported JSON with derived source passages', async () => {
    const rawSource = '第一段：LoRA 通过冻结预训练矩阵并引入低秩矩阵 A 与 B 实现参数高效微调。\n第二段：训练完成后可将增量无损合并回原权重，实现零推理延迟。';
    const prompt = buildFlagshipBridgePrompt(rawSource);
    expect(prompt).toContain('840');
    expect(prompt).toContain('renderConceptStage');
    expect(prompt).toContain('LoRA');

    const imported = await importFlagshipBridgeJson(
      JSON.stringify({
        id: 'bridge-test',
        title: '旗舰协同导入测试',
        subtitle: '零 API 成本导入验证',
        category: '算法机制',
        readingMinutes: 3,
        tldr: ['要点1', '要点2'],
        sourceSummary: '测试源文',
        blocks: [
          {
            id: 'sb-1',
            type: 'bespoke_sandbox',
            title: '矩阵沙盒',
            subtitle: '测试',
            epistemicMode: 'exact_formula',
            params: [{ id: 'r', label: '秩 r', min: 1, max: 8, step: 1, defaultValue: 4 }],
            sandboxHtml: SAMPLE_SANDBOX_HTML,
            takeaway: '测试通过',
          },
          {
            id: 'flow-1',
            type: 'step_flow',
            title: '流程',
            subtitle: '测试',
            steps: [
              { id: 's1', badge: 'Step 1', title: '步骤1', summary: '摘要1', detail: '详情1' },
              { id: 's2', badge: 'Step 2', title: '步骤2', summary: '摘要2', detail: '详情2' },
            ],
          },
        ],
      }),
      rawSource,
    );

    expect(imported.themeWorld).toBe('sage-pine');
    expect(imported.sourcePassages?.length).toBeGreaterThanOrEqual(2);
    expect(imported.compilerTrace.model).toContain('Flagship Web Bridge');
  });

  it('automatically retries HTTP 503 high-demand spike on gemini-4-hydrogen and succeeds', async () => {
    const validDoc = {
      id: 'retry-503-doc',
      title: '503 自动退避重试测试',
      subtitle: '验证高峰拥塞自动恢复',
      category: '算法机制',
      themeWorld: 'sage-pine',
      readingMinutes: 3,
      tldr: ['要点1', '要点2'],
      sourceSummary: '测试源文',
      sourcePassages: [{ id: 'p1', label: '§1', excerpt: '原文测试摘录。' }],
      blocks: [
        {
          id: 'sb-1',
          type: 'bespoke_sandbox',
          title: '温度采样沙盒',
          subtitle: '测试',
          epistemicMode: 'exact_formula',
          sourceAnchorIds: ['§1'],
          params: [{ id: 't_val', label: '温度', min: 1, max: 10, step: 1, defaultValue: 5 }],
          outputs: [{ id: 'o1', label: 'Ln 值', formula: 'round(ln(t_val), 2)', precision: 2 }],
          sandboxHtml: SAMPLE_SANDBOX_HTML,
          takeaway: '退避重试成功',
        },
        {
          id: 'flow-1',
          type: 'step_flow',
          title: '流程',
          subtitle: '测试',
          steps: [
            { id: 's1', badge: 'Step 1', title: '步骤1', summary: '摘要1', detail: '详情1' },
            { id: 's2', badge: 'Step 2', title: '步骤2', summary: '摘要2', detail: '详情2' },
          ],
        },
      ],
    };

    let callCount = 0;
    const fetchMock = vi.fn(async () => {
      callCount++;
      if (callCount === 1) {
        return new Response(
          JSON.stringify({
            error: {
              code: 503,
              message:
                'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.',
            },
          }),
          { status: 503 },
        );
      }
      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: 'STOP',
              content: { parts: [{ text: JSON.stringify(validDoc) }] },
            },
          ],
        }),
        { status: 200 },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const progressLogs: string[] = [];
    const doc = await compileArticleToInteractiveDoc(
      '这是一段超过六十个字符的大模型温度采样与核采样原理测试文章，用于验证遇到 HTTP 503 云端拥塞时的自动退避重试与恢复能力。',
      {
        provider: 'gemini',
        apiKey: 'AIzaSyTestKey12345678901234567890',
        model: 'gemini-4-hydrogen',
        thinkingLevel: 'HIGH',
      },
      (msg) => progressLogs.push(msg),
    );

    expect(callCount).toBe(2);
    expect(doc.id).toBe('retry-503-doc');
    expect(progressLogs.some((m) => m.includes('HTTP 503'))).toBe(true);
    // Also verifies "§1" was auto-normalized to "p1"
    expect(doc.blocks[0].sourceAnchorIds).toEqual(['p1']);
  }, 10000);

  it('normalizes Math.* formula prefixes, nested §-anchors, and alias fields on deep_dive_cards & quiz', async () => {
    const rawDocWithAliases = {
      id: 'alias-normalization-doc',
      title: '别名自愈与 Math 前缀测试',
      subtitle: '验证 downstream schema 防呆',
      category: '算法机制',
      themeWorld: 'sage-pine',
      readingMinutes: 3,
      tldr: ['要点1', '要点2'],
      sourceSummary: '测试源文',
      sourcePassages: [{ id: 'p1', label: '§1', excerpt: '温度采样核心段落。' }],
      blocks: [
        {
          type: 'bespoke_sandbox',
          title: '温度采样实验',
          subtitle: '验证 Math.exp 与 Math.round',
          epistemicMode: 'exact_formula',
          sourceAnchorIds: ['§1'],
          params: [{ id: 'temp', label: '温度', min: 0.1, max: 2, step: 0.1, defaultValue: 1 }],
          outputs: [
            { id: 'o1', label: '缩放指数', formula: 'Math.round(Math.exp(1 / temp), 2)', precision: 2 },
          ],
          sandboxHtml: SAMPLE_SANDBOX_HTML,
          takeaway: 'Math 前缀已自动剥离。',
        },
        {
          type: 'deep_dive_cards',
          title: '关键边界深挖',
          subtitle: '别名字段自愈',
          cards: [
            { title: '低温坍缩', summary: '逼近贪心解码', detail: 'T 趋近 0 时概率集中于最大 logit。', sourceAnchorId: '§1' },
            { title: '高温发散', summary: '分布拉平', detail: 'T > 1 时长尾词被采样的概率上升。', sourceAnchorId: 'passage-1' },
          ],
        },
        {
          type: 'quiz',
          title: '机制快检',
          subtitle: '别名字段自愈',
          questions: [
            {
              prompt: '当 T 趋近于 0 时，采样趋向于？',
              options: ['随机采样', '贪心解码'],
              correctIndex: 1,
              explanation: '低温放大 logit 差异，最大概率项逼近 1。',
              sourceAnchorId: '§1',
            },
          ],
        },
      ],
    };

    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: 'STOP',
              content: { parts: [{ text: JSON.stringify(rawDocWithAliases) }] },
            },
          ],
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const doc = await compileArticleToInteractiveDoc(
      '这是一段超过六十个字符的大模型温度采样与核采样原理测试文章，用于验证 Math.* 公式前缀与 deep_dive_cards/quiz 别名字段自愈。',
      {
        provider: 'gemini',
        apiKey: 'AIzaSyTestKey12345678901234567890',
        model: 'gemini-4-hydrogen',
        thinkingLevel: 'HIGH',
      },
    );

    const cardsBlock = doc.blocks[1];
    const quizBlock = doc.blocks[2];
    expect(cardsBlock.id).toBe('block-2');
    expect(cardsBlock.type).toBe('deep_dive_cards');
    if (cardsBlock.type === 'deep_dive_cards') {
      expect(cardsBlock.cards[0].id).toBe('c1');
      expect(cardsBlock.cards[0].oneLiner).toBe('逼近贪心解码');
      expect(cardsBlock.cards[0].deepExplanation).toContain('概率集中');
      expect(cardsBlock.cards[0].sourceAnchorId).toBe('p1');
      expect(cardsBlock.cards[1].sourceAnchorId).toBe('p1');
    }
    expect(quizBlock.type).toBe('quiz');
    if (quizBlock.type === 'quiz') {
      expect(quizBlock.questions[0].id).toBe('q1');
      expect(quizBlock.questions[0].question).toContain('T 趋近于 0');
      expect(quizBlock.questions[0].choices).toEqual(['随机采样', '贪心解码']);
      expect(quizBlock.questions[0].sourceAnchorId).toBe('p1');
    }
  });
});
