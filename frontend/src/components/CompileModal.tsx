import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Globe2,
  KeyRound,
  Loader2,
  RefreshCw,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  buildFlagshipBridgePrompt,
  compileArticleToInteractiveDoc,
  CompilerApiError,
  importFlagshipBridgeJson,
  rankGeminiModels,
  type CompileConfig,
  type GeminiThinkingLevel,
  type ProviderType,
  type RankedGeminiModel,
} from '../compiler/clientCompiler';
import type { InteractiveExplainerDoc } from '../schema/dsl';
import { SAMPLE_RAW_ARTICLES } from '../presets';

const DEFAULT_GEMINI_MODELS: RankedGeminiModel[] = rankGeminiModels([
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-4-neon',
  'gemini-4-argon',
  'gemini-4-carbon',
]);

const DEFAULT_OPENAI_MODELS = ['deepseek-chat', 'qwen-plus', 'gpt-4o-mini', 'gpt-4o'];

const STAGE_STEPS = [
  '文档基因路由与主题匹配',
  '840×460 动态微沙盒合成',
  'AST + 离屏渲染双层自愈校验',
];

export function CompileModal({
  onClose,
  onCompiled,
}: {
  onClose: () => void;
  onCompiled: (doc: InteractiveExplainerDoc) => void;
}) {
  const [track, setTrack] = useState<'api' | 'bridge'>('api');
  const [provider, setProvider] = useState<ProviderType>(
    () => (sessionStorage.getItem('cp_provider') as ProviderType) || 'gemini',
  );
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem('cp_api_key') || '');
  const [model, setModel] = useState(() => {
    const saved = sessionStorage.getItem('cp_model');
    if (saved && !saved.includes('2.5') && !saved.includes('2.0')) return saved;
    return 'gemini-4-hydrogen';
  });
  const [thinkingLevel, setThinkingLevel] = useState<GeminiThinkingLevel>(
    () => (sessionStorage.getItem('cp_thinking') as GeminiThinkingLevel) || 'HIGH',
  );
  const [customMode, setCustomMode] = useState(false);
  const [autoFallback, setAutoFallback] = useState(true);
  const [baseUrl, setBaseUrl] = useState(
    () => sessionStorage.getItem('cp_base_url') || 'https://api.deepseek.com/v1',
  );
  const [sourceText, setSourceText] = useState(SAMPLE_RAW_ARTICLES[0].content);

  // Track B: Flagship Web Bridge
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [bridgeJson, setBridgeJson] = useState('');

  const [geminiModels, setGeminiModels] = useState<RankedGeminiModel[]>(DEFAULT_GEMINI_MODELS);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelsFetched, setModelsFetched] = useState(false);

  const [compiling, setCompiling] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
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
      // Keep default 4th-gen list
    } finally {
      setLoadingModels(false);
    }
  };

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
      setModel('gemini-4-hydrogen');
    } else {
      setModel(DEFAULT_OPENAI_MODELS[0]);
    }
  };

  const handleCompileApi = async (overrideModel?: string) => {
    const targetModel = (overrideModel ?? model).trim();
    if (!apiKey.trim()) {
      setErrorMsg('请先填入 API Key，或直接切换至右侧「旗舰网页版协同模式」免 Key 编译。');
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
    setStageIdx(0);
    sessionStorage.setItem('cp_provider', provider);
    sessionStorage.setItem('cp_api_key', apiKey.trim());
    sessionStorage.setItem('cp_model', targetModel);
    sessionStorage.setItem('cp_thinking', thinkingLevel);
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
      thinkingLevel,
      fallbackModels,
    };

    try {
      const compiledDoc = await compileArticleToInteractiveDoc(
        sourceText,
        cfg,
        (msg, idx) => {
          setProgressMsg(msg);
          setStageIdx(idx);
        },
      );
      const usedModel = compiledDoc.compilerTrace?.model?.split(' (')[0];
      if (usedModel) sessionStorage.setItem('cp_model', usedModel);
      onCompiled(compiledDoc);
      onClose();
    } catch (err) {
      if (err instanceof CompilerApiError && err.parsed) {
        setErrorMsg(err.parsed.summary);
        setRawErrorDetail(err.parsed.rawDetail);
      } else {
        setErrorMsg((err as Error).message || '编译失败，请检查 API Key 或尝试旗舰网页版协同模式。');
        setRawErrorDetail('');
      }
    } finally {
      setCompiling(false);
    }
  };

  const handleCopyBridgePrompt = async () => {
    if (sourceText.trim().length < 60) {
      setErrorMsg('请先在上方粘贴至少 60 字的源文章。');
      return;
    }
    setErrorMsg('');
    const prompt = buildFlagshipBridgePrompt(sourceText);
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2600);
    } catch {
      setErrorMsg('浏览器剪贴板写入受限，请手动复制。');
    }
  };

  const handleImportBridge = async () => {
    if (!bridgeJson.trim()) {
      setErrorMsg('请先粘贴 Gemini 4 Carbon / ChatGPT 返回的 JSON 内容。');
      return;
    }
    setErrorMsg('');
    setCompiling(true);
    setStageIdx(2);
    setProgressMsg('正在执行双层确定性校验（AST 公式闭包 + 840×460 离屏渲染探针）...');
    try {
      const doc = await importFlagshipBridgeJson(bridgeJson, sourceText);
      onCompiled(doc);
      onClose();
    } catch (err) {
      setErrorMsg((err as Error).message || 'JSON 解析或校验失败。');
    } finally {
      setCompiling(false);
    }
  };

  const recommendedGemini = geminiModels.filter((m) => m.tier === 'recommended');
  const paidGemini = geminiModels.filter((m) => m.tier === 'standard');
  const otherGemini = geminiModels.filter((m) => m.tier === 'experimental');
  const allKnownIds =
    provider === 'gemini' ? geminiModels.map((m) => m.id) : DEFAULT_OPENAI_MODELS;
  const selectValue = customMode || !allKnownIds.includes(model) ? '__custom__' : model;

  return (
    <div
      style={{ backgroundColor: 'rgba(20, 20, 19, 0.38)' }}
      className="fixed inset-0 z-50 backdrop-blur-[3px] flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-lg)',
        }}
        className="w-full max-w-3xl max-h-[90vh] rounded-[24px] border flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface-soft)',
            borderColor: 'var(--border-hairline)',
          }}
          className="px-6 py-4 border-b flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div
              style={{
                backgroundColor: 'var(--theme-wash)',
                color: 'var(--theme-primary)',
              }}
              className="w-9 h-9 rounded-2xl flex items-center justify-center"
            >
              <Wand2 className="w-4 h-4" />
            </div>
            <div>
              <h2
                style={{ color: 'var(--ink-primary)' }}
                className="font-display text-lg font-medium"
              >
                现场编译新文章为可溯源互动图解
              </h2>
              <p style={{ color: 'var(--ink-muted)' }} className="text-xs">
                支持第 4 代 API 直连与免 Key 旗舰网页版协同双轨算力
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={compiling}
            aria-label="关闭编译面板"
            style={{
              backgroundColor: 'var(--bg-recessed)',
              color: 'var(--ink-body)',
            }}
            className="rounded-full p-2 cursor-pointer disabled:opacity-40 transition-transform duration-150 ease-out active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Track Switcher */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface-soft)',
            borderColor: 'var(--border-hairline)',
          }}
          className="px-6 py-2.5 border-b flex flex-wrap gap-2"
        >
          <button
            type="button"
            onClick={() => {
              setTrack('api');
              setErrorMsg('');
            }}
            style={{
              backgroundColor: track === 'api' ? 'var(--theme-primary)' : 'var(--bg-recessed)',
              color: track === 'api' ? 'var(--bg-canvas)' : 'var(--ink-body)',
            }}
            className="inline-flex items-center gap-1.5 rounded-full pl-3.5 pr-3 py-1.5 text-xs font-medium cursor-pointer transition-colors duration-150 ease-out"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>轨道 A：第 4 代 API 自动直连</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTrack('bridge');
              setErrorMsg('');
            }}
            style={{
              backgroundColor: track === 'bridge' ? 'var(--theme-primary)' : 'var(--bg-recessed)',
              color: track === 'bridge' ? 'var(--bg-canvas)' : 'var(--ink-body)',
            }}
            className="inline-flex items-center gap-1.5 rounded-full pl-3.5 pr-3 py-1.5 text-xs font-medium cursor-pointer transition-colors duration-150 ease-out"
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>轨道 B：旗舰网页版协同（免 Key 用 Carbon / ChatGPT）</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Source Text Input (Shared across both tracks) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span style={{ color: 'var(--ink-primary)' }} className="text-xs font-medium">
                粘贴技术长文、论文摘要或产品方案（或点选测试样文）
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_RAW_ARTICLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSourceText(s.content)}
                    style={{
                      backgroundColor: 'var(--bg-recessed)',
                      color: 'var(--ink-body)',
                    }}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-medium cursor-pointer hover:opacity-85"
                  >
                    {s.title.slice(0, 12)}...
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={6}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="在此粘贴论文核心章节、算法原理或系统设计文档..."
              style={{
                backgroundColor: 'var(--bg-surface-soft)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
              className="w-full rounded-2xl border p-3.5 text-xs leading-[1.7] focus:outline-none"
            />
          </div>

          {track === 'api' ? (
            <div
              style={{
                backgroundColor: 'var(--bg-surface-soft)',
                borderColor: 'var(--border-hairline)',
              }}
              className="rounded-2xl border p-4 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span style={{ color: 'var(--ink-primary)' }} className="text-xs font-medium">
                  模型接口配置（浏览器端直连，Key 仅存于当前会话内存）
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => switchProvider('gemini')}
                    style={{
                      backgroundColor:
                        provider === 'gemini' ? 'var(--theme-primary)' : 'var(--bg-canvas)',
                      color: provider === 'gemini' ? 'var(--bg-canvas)' : 'var(--ink-body)',
                      borderColor: 'var(--border-hairline)',
                    }}
                    className="rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer"
                  >
                    Google Gemini 4 API
                  </button>
                  <button
                    type="button"
                    onClick={() => switchProvider('openai_compat')}
                    style={{
                      backgroundColor:
                        provider === 'openai_compat'
                          ? 'var(--theme-primary)'
                          : 'var(--bg-canvas)',
                      color:
                        provider === 'openai_compat'
                          ? 'var(--bg-canvas)'
                          : 'var(--ink-body)',
                      borderColor: 'var(--border-hairline)',
                    }}
                    className="rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer"
                  >
                    OpenAI 兼容 (DeepSeek / 千问)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    style={{ color: 'var(--ink-muted)' }}
                    className="block text-[11px] font-medium mb-1"
                  >
                    API Key
                  </label>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={
                      provider === 'gemini'
                        ? 'AIzaSy...（粘贴后自动同步第 4 代模型）'
                        : 'sk-...'
                    }
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--ink-primary)',
                    }}
                    className="w-full rounded-xl border px-3 py-2 text-xs font-mono-code focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      style={{ color: 'var(--ink-muted)' }}
                      className="text-[11px] font-medium"
                    >
                      选择模型 {modelsFetched && '（已同步最新列表）'}
                    </label>
                    {provider === 'gemini' && (
                      <button
                        type="button"
                        onClick={() => fetchGeminiModels(apiKey)}
                        disabled={loadingModels || !apiKey.trim()}
                        style={{ color: 'var(--theme-primary)' }}
                        className="inline-flex items-center gap-1 text-[11px] font-medium disabled:opacity-40 cursor-pointer"
                      >
                        <RefreshCw
                          className={`w-3 h-3 ${loadingModels ? 'animate-spin' : ''}`}
                        />
                        刷新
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
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--ink-primary)',
                      }}
                      className="w-full rounded-xl border px-3 py-2 text-xs font-mono-code focus:outline-none"
                    >
                      {provider === 'gemini' ? (
                        <>
                          {recommendedGemini.length > 0 && (
                            <optgroup label="免费层可用 · 第 4 代与 3.8 主力">
                              {recommendedGemini.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.id}
                                </option>
                              ))}
                            </optgroup>
                          )}
                          {paidGemini.length > 0 && (
                            <optgroup label="Gemini 4 旗舰（需激活 Paid Tier Billing）">
                              {paidGemini.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.id}
                                </option>
                              ))}
                            </optgroup>
                          )}
                          {otherGemini.length > 0 && (
                            <optgroup label="其他预览模型">
                              {otherGemini.map((m) => (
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
                        placeholder="输入模型 ID，例如 gemini-4-hydrogen"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--ink-primary)',
                        }}
                        className="w-full rounded-xl border px-3 py-1.5 text-xs font-mono-code focus:outline-none"
                      />
                    )}
                  </div>
                </div>

                {provider === 'gemini' && (
                  <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      <span style={{ color: 'var(--ink-muted)' }} className="text-[11px]">
                        Gemini 4 思考深度：
                      </span>
                      {(['HIGH', 'XHIGH'] as GeminiThinkingLevel[]).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setThinkingLevel(lvl)}
                          style={{
                            backgroundColor:
                              thinkingLevel === lvl
                                ? 'var(--theme-wash)'
                                : 'var(--bg-canvas)',
                            color:
                              thinkingLevel === lvl
                                ? 'var(--theme-primary)'
                                : 'var(--ink-muted)',
                            borderColor:
                              thinkingLevel === lvl
                                ? 'var(--theme-rim)'
                                : 'var(--border-hairline)',
                          }}
                          className="rounded-full border px-2.5 py-0.5 text-[11px] font-mono-code font-medium cursor-pointer"
                        >
                          {lvl === 'HIGH' ? 'HIGH · 均衡深度' : 'XHIGH · 极限推理'}
                        </button>
                      ))}
                    </div>

                    <label
                      style={{ color: 'var(--ink-muted)' }}
                      className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={autoFallback}
                        onChange={(e) => setAutoFallback(e.target.checked)}
                      />
                      遇 503 拥塞 / 429 限流自动退避重试与降级
                    </label>
                  </div>
                )}

                {provider === 'openai_compat' && (
                  <div className="sm:col-span-2">
                    <label
                      style={{ color: 'var(--ink-muted)' }}
                      className="block text-[11px] font-medium mb-1"
                    >
                      Base URL（DeepSeek: https://api.deepseek.com/v1）
                    </label>
                    <input
                      type="text"
                      value={baseUrl}
                      onChange={(e) => setBaseUrl(e.target.value)}
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--ink-primary)',
                      }}
                      className="w-full rounded-xl border px-3 py-2 text-xs font-mono-code focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              style={{
                backgroundColor: 'var(--bg-surface-soft)',
                borderColor: 'var(--border-hairline)',
              }}
              className="rounded-2xl border p-4 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div style={{ color: 'var(--ink-primary)' }} className="text-xs font-medium">
                    第 1 步：复制编译器协议包，直接发给 Gemini 4 Carbon 网页版 / ChatGPT / Codex
                  </div>
                  <p style={{ color: 'var(--ink-muted)' }} className="text-[11px]">
                    已内置 840×460 固定画布视觉契约、暖调变量与原文锚点要求，零 API 成本。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyBridgePrompt}
                  style={{
                    backgroundColor: 'var(--theme-primary)',
                    color: 'var(--bg-canvas)',
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full pl-3.5 pr-3 py-1.5 text-xs font-medium cursor-pointer transition-transform duration-150 ease-out active:scale-97"
                >
                  {copiedPrompt ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedPrompt ? '已复制协议 Prompt' : '一键复制编译协议'}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  style={{ color: 'var(--ink-primary)' }}
                  className="block text-xs font-medium"
                >
                  第 2 步：粘贴旗舰模型返回的 JSON 结果
                </label>
                <textarea
                  rows={5}
                  value={bridgeJson}
                  onChange={(e) => setBridgeJson(e.target.value)}
                  placeholder='粘贴旗舰模型输出的 {"id": "...", "blocks": [...]} JSON，点击下方按钮执行本地双层校验并渲染...'
                  style={{
                    backgroundColor: 'var(--bg-obsidian)',
                    color: 'var(--ink-on-obsidian)',
                    borderColor: 'var(--border-obsidian)',
                  }}
                  className="w-full rounded-xl border p-3 text-xs font-mono-code focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Luminous Compilation Theater Progress Panel */}
          <AnimatePresence>
            {compiling && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  backgroundColor: 'var(--theme-wash)',
                  borderColor: 'var(--theme-rim)',
                }}
                className="cp-gleam relative overflow-hidden rounded-2xl border p-4 space-y-3"
              >
                <div className="flex items-center gap-2.5 text-xs font-medium" style={{ color: 'var(--theme-primary)' }}>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>{progressMsg || '正在启动 ConceptPlay 2.0 编译剧场...'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {STAGE_STEPS.map((label, i) => {
                    const active = i <= stageIdx;
                    return (
                      <div
                        key={label}
                        style={{
                          backgroundColor: active ? 'var(--bg-canvas)' : 'transparent',
                          borderColor: active ? 'var(--theme-primary)' : 'var(--border-hairline)',
                          color: active ? 'var(--ink-primary)' : 'var(--ink-muted)',
                        }}
                        className="rounded-xl border px-3 py-2 text-[11px] font-medium"
                      >
                        {i + 1}. {label}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error Box */}
          {errorMsg && (
            <div
              style={{
                backgroundColor: 'var(--status-error-wash)',
                borderColor: 'var(--status-error)',
                color: 'var(--ink-primary)',
              }}
              className="rounded-2xl border p-4 text-xs space-y-2"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--status-error)' }}
                />
                <div className="space-y-2 flex-1">
                  <p className="leading-relaxed whitespace-pre-line">{errorMsg}</p>
                  <div className="flex flex-wrap items-center gap-3">
                    {track === 'api' && (
                      <button
                        type="button"
                        onClick={() => handleCompileApi()}
                        disabled={compiling}
                        style={{
                          backgroundColor: 'var(--theme-primary)',
                          color: 'var(--bg-canvas)',
                        }}
                        className="rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer"
                      >
                        使用当前模型立即重试
                      </button>
                    )}
                    {track === 'api' &&
                      provider === 'gemini' &&
                      model !== 'gemini-4-hydrogen' && (
                        <button
                          type="button"
                          onClick={() => handleCompileApi('gemini-4-hydrogen')}
                          disabled={compiling}
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            color: 'var(--theme-primary)',
                            borderColor: 'var(--theme-rim)',
                          }}
                          className="rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer"
                        >
                          改用 gemini-4-hydrogen 重试
                        </button>
                      )}
                    {track === 'api' && (
                      <button
                        type="button"
                        onClick={() => setTrack('bridge')}
                        style={{ color: 'var(--theme-primary)' }}
                        className="text-[11px] font-medium underline cursor-pointer"
                      >
                        切换免 Key 旗舰网页版协同模式
                      </button>
                    )}
                    {rawErrorDetail && (
                      <button
                        type="button"
                        onClick={() => setShowRawError((v) => !v)}
                        style={{ color: 'var(--ink-muted)' }}
                        className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer"
                      >
                        {showRawError ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                        {showRawError ? '收起原始报错' : '查看完整原始报错'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
              {showRawError && rawErrorDetail && (
                <pre
                  style={{
                    backgroundColor: 'var(--bg-obsidian)',
                    color: 'var(--ink-on-obsidian)',
                  }}
                  className="max-h-36 overflow-auto rounded-xl p-3 text-[11px] font-mono-code whitespace-pre-wrap break-all"
                >
                  {rawErrorDetail}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface-soft)',
            borderColor: 'var(--border-hairline)',
          }}
          className="px-6 py-4 border-t flex items-center justify-between gap-3"
        >
          <span style={{ color: 'var(--ink-muted)' }} className="text-[11px]">
            编译自动附带 AST 公式闭包校验、离屏沙盒探针与原文段落锚定
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={compiling}
              style={{
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--ink-body)',
                boxShadow: 'var(--shadow-sm)',
              }}
              className="rounded-full px-4 py-2 text-xs font-medium cursor-pointer"
            >
              取消
            </button>
            {track === 'api' ? (
              <button
                type="button"
                onClick={() => handleCompileApi()}
                disabled={compiling}
                style={{
                  backgroundColor: 'var(--theme-primary)',
                  color: 'var(--bg-canvas)',
                }}
                className="inline-flex items-center gap-1.5 rounded-full pl-4 pr-3.5 py-2 text-xs font-medium disabled:opacity-50 cursor-pointer transition-transform duration-150 ease-out active:scale-97"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{compiling ? '编译中...' : '开始编译互动图解'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleImportBridge}
                disabled={compiling}
                style={{
                  backgroundColor: 'var(--theme-primary)',
                  color: 'var(--bg-canvas)',
                }}
                className="inline-flex items-center gap-1.5 rounded-full pl-4 pr-3.5 py-2 text-xs font-medium disabled:opacity-50 cursor-pointer transition-transform duration-150 ease-out active:scale-97"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{compiling ? '校验渲染中...' : '双层校验并导入渲染'}</span>
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
