import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  compileArticleToInteractiveDoc,
  extractGeminiResponseText,
  parseGeminiHttpError,
  rankGeminiModels,
} from './clientCompiler';

describe('Gemini model ranking and error resilience', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ranks free-tier stable flash models ahead of pro and experimental models', () => {
    const ranked = rankGeminiModels([
      'models/gemini-4-neon',
      'models/gemini-2.5-pro',
      'models/gemini-2.5-flash-tts',
      'models/gemini-2.0-flash',
      'models/gemini-2.5-flash',
      'models/gemini-2.5-flash-image-preview',
      'models/gemini-3.1-pro-preview',
      'models/gemini-2.5-flash-lite',
    ]);

    expect(ranked.map((m) => m.id)).toEqual([
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-2.0-flash',
      'gemini-2.5-pro',
      'gemini-4-neon',
      'gemini-3.1-pro-preview',
    ]);
    expect(ranked[0].tier).toBe('recommended');
    expect(ranked.find((m) => m.id === 'gemini-4-neon')?.tier).toBe('experimental');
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

    const rateLimited = parseGeminiHttpError(
      429,
      'gemini-2.5-flash',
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

  it('extracts non-thought JSON text from Gemini thinking model responses', () => {
    const text = extractGeminiResponseText({
      candidates: [
        {
          finishReason: 'STOP',
          content: {
            parts: [
              { thought: true, text: 'Let me think step by step...' },
              { text: '{"ok": true}' },
            ],
          },
        },
      ],
    });
    expect(text).toBe('{"ok": true}');
  });

  it('auto-falls back to a working flash model when primary model returns 429 zero-quota', async () => {
    const validDoc = {
      id: 'fallback-doc',
      title: '自动降级测试文档',
      subtitle: '验证 429 容错切换',
      category: '系统架构',
      readingMinutes: 3,
      tldr: ['要点一', '要点二'],
      sourceSummary: '测试自动回退逻辑',
      blocks: [
        {
          id: 'sim-1',
          type: 'simulator',
          title: '参数模拟器',
          subtitle: '测试公式求值',
          intuition: '调参观察指标变化',
          params: [
            { id: 'x', label: '参数 X', unit: '', min: 1, max: 10, step: 1, defaultValue: 5 },
          ],
          outputs: [
            { id: 'y', label: '指标 Y', unit: '%', formula: 'x * 10', precision: 0 },
          ],
          sweepParamId: 'x',
          chartType: 'line',
          chartYLabel: 'Y (%)',
          chartSeries: [{ label: '曲线', formula: 'x * 10', color: '#2563EB' }],
          takeaway: '线性增长',
        },
        {
          id: 'flow-1',
          type: 'step_flow',
          title: '步进流程',
          subtitle: '两步示意',
          steps: [
            { id: 's1', badge: 'Step 1', title: '检测', summary: '检测限额', detail: '收到 429' },
            { id: 's2', badge: 'Step 2', title: '降级', summary: '切换 Flash', detail: '成功编译' },
          ],
        },
      ],
    };

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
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
      // First call to gemini-2.5-flash is Stage 1 Planner, second is Stage 2 Compiler
      const isPlanner = fetchMock.mock.calls.filter((c) => String(c[0]).includes('gemini-2.5-flash')).length === 1;
      const payload = isPlanner ? { coreThesis: 'fallback works' } : validDoc;
      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: 'STOP',
              content: { parts: [{ text: JSON.stringify(payload) }] },
            },
          ],
        }),
        { status: 200 },
      );
    });

    vi.stubGlobal('fetch', fetchMock);

    const doc = await compileArticleToInteractiveDoc(
      '这是一段用于测试自动容错切换逻辑的技术文章正文，确保长度超过六十个字符并且能够顺利触发多阶段编译流程与确定性校验闭环。',
      {
        provider: 'gemini',
        apiKey: 'AIzaSyTestKey12345678901234567890',
        model: 'gemini-4-neon',
        fallbackModels: ['gemini-2.5-flash', 'gemini-2.5-flash-lite'],
      },
    );

    expect(doc.id).toBe('fallback-doc');
    expect(doc.compilerTrace?.model).toBe('gemini-2.5-flash (gemini)');
    expect(doc.compilerTrace?.stages[0].detail).toContain('gemini-2.5-flash');
  });
});
