import { useEffect, useState } from 'react';
import { AlertCircle, ChevronDown, ChevronRight, Loader2, RefreshCw, Sparkles, Wand2, X } from 'lucide-react';
import {
  compileArticleToInteractiveDoc,
  CompilerApiError,
  rankGeminiModels,
  type CompileConfig,
  type ProviderType,
  type RankedGeminiModel,
} from '../compiler/clientCompiler';
import type { InteractiveExplainerDoc } from '../schema/dsl';
import { SAMPLE_RAW_ARTICLES } from '../presets';

const DEFAULT_GEMINI_MODELS: RankedGeminiModel[] = rankGeminiModels([
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-2.5-pro',
]);

const DEFAULT_OPENAI_MODELS = ['deepseek-chat', 'qwen-plus', 'gpt-4o-mini', 'gpt-4o'];

export function CompileModal({
  onClose,
  onCompiled,
}: {
  onClose: () => void;
  onCompiled: (doc: InteractiveExplainerDoc) => void;
}) {
  const [provider, setProvider] = useState<ProviderType>(
    () => (sessionStorage.getItem('cp_provider') as ProviderType) || 'gemini',
  );
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem('cp_api_key') || '');
  const [model, setModel] = useState(() => {
    const saved = sessionStorage.getItem('cp_model');
    if (saved && saved !== 'gemini-3.5-flash' && saved !== 'gemini-3.8-flash') return saved;
    return 'gemini-2.5-flash';
  });
  const [customMode, setCustomMode] = useState(false);
  const [autoFallback, setAutoFallback] = useState(true);
  const [baseUrl, setBaseUrl] = useState(
    () => sessionStorage.getItem('cp_base_url') || 'https://api.deepseek.com/v1',
  );
  const [sourceText, setSourceText] = useState(SAMPLE_RAW_ARTICLES[0].content);

  const [geminiModels, setGeminiModels] = useState<RankedGeminiModel[]>(DEFAULT_GEMINI_MODELS);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelsFetched, setModelsFetched] = useState(false);

  const [compiling, setCompiling] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [rawErrorDetail, setRawErrorDetail] = useState('');
  const [showRawError, setShowRawError] = useState(false);

  const fetchGeminiModels = async (keyToUse: string) => {
    const cleanKey = keyToUse.trim();
    if (!cleanKey || cleanKey.length < 20) return;
    setLoadingModels(true);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`,
      );
      if (!res.ok) return;
      const data = await res.json();
      const rawIds: string[] = (data.models || [])
        .filter((m: { name?: string; supportedGenerationMethods?: string[] }) =>
          m.supportedGenerationMethods?.includes('generateContent'),
        )
        .map((m: { name: string }) => m.name);

      const ranked = rankGeminiModels(rawIds);

      if (ranked.length > 0) {
        setGeminiModels(ranked);
        setModelsFetched(true);
        const ids = ranked.map((m) => m.id);
        if (!ids.includes(model)) {
          setModel(ranked[0].id);
          setCustomMode(false);
        }
      }
    } catch {
      // Keep default preset list if network/key check fails
    } finally {
      setLoadingModels(false);
    }
  };

  // Auto-fetch available Gemini models when user pastes a valid-looking Gemini API key
  useEffect(() => {
    if (provider === 'gemini' && apiKey.trim().startsWith('AIza') && apiKey.trim().length >= 30) {
      const timer = window.setTimeout(() => {
        fetchGeminiModels(apiKey);
      }, 350);
      return () => window.clearTimeout(timer);
    }
  }, [apiKey, provider]);

  const switchProvider = (next: ProviderType) => {
    setProvider(next);
    setCustomMode(false);
    setErrorMsg('');
    setRawErrorDetail('');
    if (next === 'gemini') {
      setGeminiModels(DEFAULT_GEMINI_MODELS);
      setModel(DEFAULT_GEMINI_MODELS[0].id);
    } else {
      setModel(DEFAULT_OPENAI_MODELS[0]);
    }
  };

  const handleCompile = async (overrideModel?: string) => {
    const targetModel = (overrideModel ?? model).trim();
    if (!apiKey.trim()) {
      setErrorMsg('请先填入 API Key（仅保存在当前浏览器会话内存中，绝不上传第三方服务器）。');
      setRawErrorDetail('');
      return;
    }
    if (sourceText.trim().length < 60) {
      setErrorMsg('请输入至少 60 字的技术说明、论文片段或产品方案文档。');
      setRawErrorDetail('');
      return;
    }

    if (overrideModel) {
      setModel(overrideModel);
      setCustomMode(false);
    }

    setErrorMsg('');
    setRawErrorDetail('');
    setShowRawError(false);
    setCompiling(true);
    sessionStorage.setItem('cp_provider', provider);
    sessionStorage.setItem('cp_api_key', apiKey.trim());
    sessionStorage.setItem('cp_model', targetModel);
    sessionStorage.setItem('cp_base_url', baseUrl.trim());

    const fallbackModels =
      provider === 'gemini' && autoFallback
        ? geminiModels
            .filter((m) => m.tier === 'recommended' && m.id !== targetModel)
            .slice(0, 3)
            .map((m) => m.id)
        : [];

    const cfg: CompileConfig = {
      provider,
      apiKey: apiKey.trim(),
      model: targetModel,
      baseUrl: baseUrl.trim(),
      fallbackModels,
    };

    try {
      const compiledDoc = await compileArticleToInteractiveDoc(sourceText, cfg, (msg) => {
        setProgressMsg(msg);
      });
      // Persist whichever model actually succeeded (in case fallback kicked in)
      const usedModel = compiledDoc.compilerTrace?.model?.split(' (')[0];
      if (usedModel) {
        sessionStorage.setItem('cp_model', usedModel);
      }
      onCompiled(compiledDoc);
      onClose();
    } catch (err) {
      if (err instanceof CompilerApiError && err.parsed) {
        setErrorMsg(err.parsed.summary);
        setRawErrorDetail(err.parsed.rawDetail);
      } else {
        setErrorMsg((err as Error).message || '编译失败，请检查 API Key 或切换其他可用模型。');
        setRawErrorDetail('');
      }
    } finally {
      setCompiling(false);
    }
  };

  const recommendedGemini = geminiModels.filter((m) => m.tier === 'recommended');
  const standardGemini = geminiModels.filter((m) => m.tier === 'standard');
  const experimentalGemini = geminiModels.filter((m) => m.tier === 'experimental');
  const allKnownIds =
    provider === 'gemini' ? geminiModels.map((m) => m.id) : DEFAULT_OPENAI_MODELS;
  const selectValue = customMode || !allKnownIds.includes(model) ? '__custom__' : model;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-700 to-indigo-800 text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Wand2 className="w-5 h-5 text-blue-200" />
            <div>
              <h2 className="text-base font-bold">现场编译新文章 → 互动图解网页</h2>
              <p className="text-xs text-blue-100">
                Planner 概念拆解 → 受控交互 DSL 生成 → 确定性校验 → Auto-Fix 自修复闭环
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={compiling}
            className="rounded-lg p-1.5 text-blue-100 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Provider selector */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">
                1. 选择编译模型接口（浏览器端直连，Key 不经过任何中转）
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => switchProvider('gemini')}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                    provider === 'gemini'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  Google Gemini API (免费层可用)
                </button>
                <button
                  type="button"
                  onClick={() => switchProvider('openai_compat')}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                    provider === 'openai_compat'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  OpenAI 兼容 (DeepSeek / 千问 / GPT)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">API Key</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={provider === 'gemini' ? 'AIzaSy... (粘贴后自动同步可用模型)' : 'sk-...'}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-600">
                    选择模型 {modelsFetched && <span className="text-emerald-600">(已按免费层友好度排序)</span>}
                  </label>
                  {provider === 'gemini' && (
                    <button
                      type="button"
                      onClick={() => fetchGeminiModels(apiKey)}
                      disabled={loadingModels || !apiKey.trim()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 disabled:opacity-40 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${loadingModels ? 'animate-spin' : ''}`} />
                      刷新列表
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <select
                    value={selectValue}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') {
                        setCustomMode(true);
                      } else {
                        setCustomMode(false);
                        setModel(e.target.value);
                      }
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none"
                  >
                    {provider === 'gemini' ? (
                      <>
                        {recommendedGemini.length > 0 && (
                          <optgroup label="推荐 · 稳定 Flash 系列（免费层优先）">
                            {recommendedGemini.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.id}
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {standardGemini.length > 0 && (
                          <optgroup label="标准 Pro 系列（部分需绑定 Billing）">
                            {standardGemini.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.id}
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {experimentalGemini.length > 0 && (
                          <optgroup label="预览 / 实验模型（免费层常为 0 额度）">
                            {experimentalGemini.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.id}
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </>
                    ) : (
                      DEFAULT_OPENAI_MODELS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))
                    )}
                    <option value="__custom__">自定义输入模型 ID...</option>
                  </select>

                  {selectValue === '__custom__' && (
                    <input
                      type="text"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      placeholder="输入完整模型 ID，如 gemini-2.5-flash"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none"
                    />
                  )}
                </div>
              </div>

              {provider === 'gemini' && (
                <div className="sm:col-span-2 flex items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoFallback}
                      onChange={(e) => setAutoFallback(e.target.checked)}
                      className="rounded border-slate-300 accent-blue-600"
                    />
                    所选模型遇 HTTP 429 无额度 / 限频时，自动降级切换至账号可用的 Flash 稳定模型
                  </label>
                </div>
              )}

              {provider === 'openai_compat' && (
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Base URL（DeepSeek: https://api.deepseek.com/v1 ｜ 通义千问: https://dashscope.aliyuncs.com/compatible-mode/v1）
                  </label>
                  <input
                    type="text"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Sample raw texts + textarea */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">
                2. 粘贴任意长文 / 论文摘要 / 产品文档（或点选右侧测试原文）
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_RAW_ARTICLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSourceText(s.content)}
                    className="rounded-md bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2 py-0.5 text-[11px] font-medium text-indigo-800 cursor-pointer"
                  >
                    示例：{s.title.slice(0, 10)}...
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={8}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="在此粘贴技术博客、论文核心章节、算法说明或产品 PRD..."
              className="w-full rounded-xl border border-slate-300 p-3.5 text-xs leading-relaxed text-slate-800 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-900 space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1.5 flex-1">
                  <p className="font-medium leading-relaxed">{errorMsg}</p>
                  <div className="flex flex-wrap items-center gap-3">
                    {provider === 'gemini' && recommendedGemini[0] && model !== recommendedGemini[0].id && (
                      <button
                        type="button"
                        onClick={() => handleCompile(recommendedGemini[0].id)}
                        disabled={compiling}
                        className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                      >
                        改用 {recommendedGemini[0].id} 立即重试
                      </button>
                    )}
                    {rawErrorDetail && (
                      <button
                        type="button"
                        onClick={() => setShowRawError((v) => !v)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
                      >
                        {showRawError ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        {showRawError ? '收起完整接口返回' : '查看完整原始报错'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
              {showRawError && rawErrorDetail && (
                <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-rose-950/95 text-rose-100 p-2.5 text-[11px] font-mono whitespace-pre-wrap break-all">
                  {rawErrorDetail}
                </pre>
              )}
            </div>
          )}

          {compiling && (
            <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3.5 flex items-center gap-3 text-xs font-medium text-blue-900">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
              <span>{progressMsg || '正在启动多阶段编译管线...'}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500">
            编译耗时通常约 12–25 秒，自动包含确定性公式校验与错误修复
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={compiling}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => handleCompile()}
              disabled={compiling}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-5 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {compiling ? '编译中...' : '开始编译互动网页'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
