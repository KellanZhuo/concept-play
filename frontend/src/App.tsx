import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  Download,
  Github,
  Layers,
  Loader2,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  resolveDocTheme,
  type InteractiveBlock,
  type InteractiveExplainerDoc,
} from './schema/dsl';
import { PRESET_DOCS } from './presets';
import { BespokeSandboxBlock } from './components/BespokeSandboxBlock';
import { SimulatorBlock } from './components/SimulatorBlock';
import { StepFlowBlock } from './components/StepFlowBlock';
import { CompareMatrixBlock } from './components/CompareMatrixBlock';
import { DeepDiveCardsBlock } from './components/DeepDiveCardsBlock';
import { QuizBlock } from './components/QuizBlock';
import { PipelineInspector } from './components/PipelineInspector';
import { CompileModal } from './components/CompileModal';
import { AmbientMeshBackdrop } from './components/primitives/AmbientMeshBackdrop';
import { useFlashlightTracker } from './components/primitives/useFlashlightTracker';
import { SourceGroundingDrawer } from './components/primitives/SourceGroundingDrawer';
import { exportStandaloneHtml } from './exporter/htmlExporter';
import { recompileSingleBlock, type ProviderType } from './compiler/clientCompiler';

export default function App() {
  useFlashlightTracker();

  const [docs, setDocs] = useState<InteractiveExplainerDoc[]>(PRESET_DOCS);
  const [activeId, setActiveId] = useState<string>(PRESET_DOCS[0].id);
  const [showTldr, setShowTldr] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [showCompileModal, setShowCompileModal] = useState(false);

  // Bidirectional Source Grounding Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeAnchorId, setActiveAnchorId] = useState<string | null>(null);

  // Single-Block Local Recompile Modal
  const [recompileBlockId, setRecompileBlockId] = useState<string | null>(null);
  const [recompilePrompt, setRecompilePrompt] = useState('');
  const [recompiling, setRecompiling] = useState(false);
  const [recompileError, setRecompileError] = useState('');

  const activeDoc = docs.find((d) => d.id === activeId) ?? docs[0];
  const activeTheme = resolveDocTheme(activeDoc);

  const switchDoc = (nextId: string) => {
    if (nextId === activeId) return;
    const apply = () => {
      setActiveId(nextId);
      setShowTldr(false);
      setActiveAnchorId(null);
    };
    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (typeof docWithVT.startViewTransition === 'function') {
      docWithVT.startViewTransition(apply);
    } else {
      apply();
    }
  };

  const handleNewCompiledDoc = (newDoc: InteractiveExplainerDoc) => {
    setDocs((prev) => [newDoc, ...prev]);
    setActiveId(newDoc.id);
    setShowTldr(false);
    setActiveAnchorId(null);
  };

  const handleSelectAnchor = (anchorId: string) => {
    setActiveAnchorId(anchorId);
    setDrawerOpen(true);
  };

  const handleJumpToAnchorBlock = (anchorId: string) => {
    const matched = activeDoc.blocks.find((b) =>
      b.sourceAnchorIds?.includes(anchorId),
    );
    setDrawerOpen(false);
    if (matched) {
      const target = document.getElementById(`block-${matched.id}`);
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleRunBlockRecompile = async () => {
    if (!recompileBlockId || !recompilePrompt.trim()) return;
    const apiKey = sessionStorage.getItem('cp_api_key') || '';
    if (!apiKey) {
      setRecompileError('请先在「编译新文章」中填入 API Key（支持免费层 gemini-4-hydrogen）。');
      return;
    }
    setRecompiling(true);
    setRecompileError('');
    try {
      const updatedDoc = await recompileSingleBlock(
        activeDoc,
        recompileBlockId,
        recompilePrompt.trim(),
        {
          provider: (sessionStorage.getItem('cp_provider') as ProviderType) || 'gemini',
          apiKey,
          model: sessionStorage.getItem('cp_model') || 'gemini-4-hydrogen',
          baseUrl: sessionStorage.getItem('cp_base_url') || undefined,
        },
      );
      setDocs((prev) => prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d)));
      setRecompileBlockId(null);
      setRecompilePrompt('');
    } catch (err) {
      setRecompileError((err as Error).message || '局部微调失败。');
    } finally {
      setRecompiling(false);
    }
  };

  const renderBlock = (block: InteractiveBlock) => {
    switch (block.type) {
      case 'bespoke_sandbox':
        return (
          <BespokeSandboxBlock
            key={block.id}
            block={block}
            themeWorld={activeTheme}
            onSelectAnchor={handleSelectAnchor}
            onRequestRecompile={(id) => {
              setRecompileBlockId(id);
              setRecompileError('');
            }}
          />
        );
      case 'simulator':
        return (
          <SimulatorBlock
            key={block.id}
            block={block}
            onSelectAnchor={handleSelectAnchor}
            onRequestRecompile={(id) => {
              setRecompileBlockId(id);
              setRecompileError('');
            }}
          />
        );
      case 'step_flow':
        return (
          <StepFlowBlock
            key={block.id}
            block={block}
            onSelectAnchor={handleSelectAnchor}
            onRequestRecompile={(id) => {
              setRecompileBlockId(id);
              setRecompileError('');
            }}
          />
        );
      case 'compare_matrix':
        return (
          <CompareMatrixBlock
            key={block.id}
            block={block}
            onSelectAnchor={handleSelectAnchor}
            onRequestRecompile={(id) => {
              setRecompileBlockId(id);
              setRecompileError('');
            }}
          />
        );
      case 'deep_dive_cards':
        return (
          <DeepDiveCardsBlock
            key={block.id}
            block={block}
            onSelectAnchor={handleSelectAnchor}
            onRequestRecompile={(id) => {
              setRecompileBlockId(id);
              setRecompileError('');
            }}
          />
        );
      case 'quiz':
        return (
          <QuizBlock
            key={block.id}
            block={block}
            onSelectAnchor={handleSelectAnchor}
            onRequestRecompile={(id) => {
              setRecompileBlockId(id);
              setRecompileError('');
            }}
          />
        );
    }
  };

  const passageCount = activeDoc.sourcePassages?.length ?? 0;

  return (
    <div
      data-theme={activeTheme}
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--ink-primary)',
      }}
      className="min-h-screen flex flex-col relative"
    >
      <AmbientMeshBackdrop />

      {/* Minimal Floating Frosted Top Bar (z-30 above progressive blur z-25) */}
      <header
        style={{
          backgroundColor: 'rgba(250, 249, 245, 0.78)',
          borderColor: 'var(--border-hairline)',
        }}
        className="sticky top-0 z-30 border-b backdrop-blur-md"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Left: Minimal Wordmark + Compact Topic Pill Switcher */}
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <div
                style={{
                  backgroundColor: 'var(--theme-primary)',
                  color: 'var(--bg-canvas)',
                }}
                className="w-7 h-7 rounded-xl flex items-center justify-center"
              >
                <Layers className="w-3.5 h-3.5" />
              </div>
              <span className="font-display font-medium text-base tracking-[-0.02em]">
                ConceptPlay
              </span>
            </div>

            <nav
              aria-label="专题切换"
              className="hidden md:flex items-center gap-1 overflow-x-auto"
            >
              {docs.map((d) => {
                const isSelected = d.id === activeDoc.id;
                const shortLabel =
                  d.id === 'lora-peft-explainer'
                    ? 'LoRA 低秩微调'
                    : d.id === 'boardgame-coldstart-explainer'
                      ? '桌游冷启动推荐'
                      : d.id === 'metric-mismatch-explainer'
                        ? 'PSNR vs CER 错配'
                        : d.title.split('：')[0].slice(0, 11);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => switchDoc(d.id)}
                    style={{
                      color: isSelected
                        ? 'var(--theme-primary)'
                        : 'var(--ink-muted)',
                    }}
                    className="relative rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 ease-out"
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="active-doc-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        style={{
                          backgroundColor: 'var(--theme-wash)',
                          borderColor: 'var(--theme-rim)',
                        }}
                        className="absolute inset-0 rounded-full border -z-10"
                      />
                    )}
                    <span className="relative z-10">{shortLabel}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Quiet Utility Pills + Primary Action */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveAnchorId(activeDoc.sourcePassages?.[0]?.id ?? null);
                setDrawerOpen(true);
              }}
              style={{
                backgroundColor: 'var(--bg-recessed)',
                color: 'var(--ink-body)',
              }}
              className="inline-flex items-center gap-1.5 rounded-full pl-3 pr-2.5 py-1.5 text-xs font-medium cursor-pointer transition-transform duration-150 ease-out active:scale-97"
            >
              <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--theme-primary)' }} />
              <span className="hidden sm:inline">原文对照</span>
              {passageCount > 0 && (
                <span className="font-mono-code text-[11px] opacity-75">
                  {passageCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowInspector(true)}
              style={{
                backgroundColor: 'var(--bg-recessed)',
                color: 'var(--ink-body)',
              }}
              className="inline-flex items-center gap-1.5 rounded-full pl-3 pr-2.5 py-1.5 text-xs font-medium cursor-pointer transition-transform duration-150 ease-out active:scale-97"
            >
              <Cpu className="w-3.5 h-3.5" style={{ color: 'var(--theme-primary)' }} />
              <span className="hidden sm:inline">编译透视</span>
            </button>

            <button
              type="button"
              onClick={() => exportStandaloneHtml(activeDoc)}
              style={{
                backgroundColor: 'var(--bg-recessed)',
                color: 'var(--ink-body)',
              }}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-full pl-3 pr-2.5 py-1.5 text-xs font-medium cursor-pointer transition-transform duration-150 ease-out active:scale-97"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出 HTML</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCompileModal(true)}
              style={{
                backgroundColor: 'var(--theme-primary)',
                color: 'var(--bg-canvas)',
              }}
              className="inline-flex items-center gap-1.5 rounded-full pl-3.5 pr-3 py-1.5 text-xs font-medium cursor-pointer transition-transform duration-150 ease-out hover:-translate-y-0.5 active:scale-97"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>编译新文章</span>
            </button>

            <a
              href="https://github.com/KellanZhuo/concept-play"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub Repository"
              style={{
                backgroundColor: 'var(--bg-recessed)',
                color: 'var(--ink-body)',
              }}
              className="rounded-full p-2 transition-transform duration-150 ease-out active:scale-95"
            >
              <Github className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Compact mobile topic strip */}
        <div className="md:hidden px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
          {docs.map((d) => {
            const isSelected = d.id === activeDoc.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => switchDoc(d.id)}
                style={{
                  backgroundColor: isSelected
                    ? 'var(--theme-wash)'
                    : 'var(--bg-recessed)',
                  color: isSelected
                    ? 'var(--theme-primary)'
                    : 'var(--ink-muted)',
                }}
                className="rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer"
              >
                {d.title.split('：')[0].slice(0, 12)}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Single-Focus Editorial Reading Stream */}
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 pb-20 flex-1">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.article
            key={activeDoc.id}
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            {/* Calm Editorial Hero (Strictly <= 80 words above the fold at 1280x800) */}
            <header className="max-w-[68ch] mx-auto space-y-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span
                  style={{
                    backgroundColor: 'var(--theme-wash)',
                    color: 'var(--theme-primary)',
                  }}
                  className="rounded-full px-3 py-0.5 font-medium"
                >
                  {activeDoc.category}
                </span>
                <span
                  style={{ color: 'var(--ink-muted)' }}
                  className="inline-flex items-center gap-1"
                >
                  <Clock className="w-3.5 h-3.5" />
                  约 {activeDoc.readingMinutes} 分钟精读
                </span>
                <span
                  style={{ color: 'var(--status-success)' }}
                  className="inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  双层校验通过
                </span>
              </div>

              <h1
                style={{ color: 'var(--ink-primary)' }}
                className="font-display text-3xl sm:text-[38px] font-medium tracking-[-0.025em] leading-[1.18]"
              >
                {activeDoc.title}
              </h1>

              <p
                style={{ color: 'var(--ink-body)' }}
                className="text-base sm:text-[17px] leading-[1.68]"
              >
                {activeDoc.subtitle}
              </p>

              {/* Progressive Disclosure Action Pills */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowTldr((v) => !v)}
                  style={{
                    backgroundColor: showTldr
                      ? 'var(--theme-wash)'
                      : 'var(--bg-recessed)',
                    color: showTldr
                      ? 'var(--theme-primary)'
                      : 'var(--ink-primary)',
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full pl-3.5 pr-3 py-1.5 text-xs font-medium cursor-pointer transition-colors duration-150 ease-out"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {showTldr
                      ? '收起核心导读'
                      : `展开 ${activeDoc.tldr.length} 条核心导读`}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                      showTldr ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {passageCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAnchorId(activeDoc.sourcePassages?.[0]?.id ?? null);
                      setDrawerOpen(true);
                    }}
                    style={{
                      backgroundColor: 'var(--bg-surface-soft)',
                      color: 'var(--ink-body)',
                      borderColor: 'var(--border-hairline)',
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border pl-3.5 pr-3 py-1.5 text-xs font-medium cursor-pointer transition-colors duration-150 ease-out"
                  >
                    <BookOpen
                      className="w-3.5 h-3.5"
                      style={{ color: 'var(--theme-primary)' }}
                    />
                    <span>核查原文段落 (§1–§{passageCount})</span>
                  </button>
                )}
              </div>

              {/* Collapsible TL;DR (Hidden by default so visual stage sits above the fold!) */}
              <AnimatePresence initial={false}>
                {showTldr && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    style={{
                      backgroundColor: 'var(--bg-surface-soft)',
                      borderColor: 'var(--border-hairline)',
                    }}
                    className="rounded-2xl border p-4 space-y-2"
                  >
                    <ul
                      style={{ color: 'var(--ink-body)' }}
                      className="space-y-1.5 text-sm leading-[1.68]"
                    >
                      {activeDoc.tldr.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            style={{ color: 'var(--theme-primary)' }}
                            className="font-medium mt-0.5"
                          >
                            •
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                    <div
                      style={{
                        color: 'var(--ink-muted)',
                        borderColor: 'var(--border-hairline)',
                      }}
                      className="pt-2 border-t text-xs"
                    >
                      源材料：{activeDoc.sourceSummary}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </header>

            {/* Interactive Narrative & Bespoke Chambers Stream */}
            <div className="space-y-12">
              {activeDoc.blocks.map((block) => renderBlock(block))}
            </div>
          </motion.article>
        </AnimatePresence>
      </main>

      {/* Quiet Editorial Footer */}
      <footer
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-surface-soft)',
          color: 'var(--ink-muted)',
        }}
        className="border-t py-6"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <strong style={{ color: 'var(--ink-primary)' }} className="font-medium">
              ConceptPlay 2.0
            </strong>{' '}
            可溯源交互式精读编译器（双层验证 + 840×460 动态微沙盒）
          </div>
          <div>
            Built by{' '}
            <a
              href="https://github.com/KellanZhuo"
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--theme-primary)' }}
              className="font-medium hover:underline"
            >
              Kellan Zhuo (卓凯珩)
            </a>
          </div>
        </div>
      </footer>

      {/* Bidirectional Source Grounding Drawer */}
      <SourceGroundingDrawer
        open={drawerOpen}
        passages={activeDoc.sourcePassages || []}
        activeAnchorId={activeAnchorId}
        sourceSummary={activeDoc.sourceSummary}
        onClose={() => setDrawerOpen(false)}
        onJumpToAnchorBlock={handleJumpToAnchorBlock}
      />

      {/* Compiler X-Ray & Eval Inspector */}
      {showInspector && (
        <PipelineInspector
          doc={activeDoc}
          onClose={() => setShowInspector(false)}
        />
      )}

      {/* Dual-Track Compilation Theater Modal */}
      {showCompileModal && (
        <CompileModal
          onClose={() => setShowCompileModal(false)}
          onCompiled={handleNewCompiledDoc}
        />
      )}

      {/* Single-Block Local Recompile Dialog */}
      <AnimatePresence>
        {recompileBlockId && (
          <div
            style={{ backgroundColor: 'rgba(20, 20, 19, 0.36)' }}
            className="fixed inset-0 z-50 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-strong)',
                boxShadow: 'var(--shadow-lg)',
              }}
              className="w-full max-w-md rounded-2xl border p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3
                  style={{ color: 'var(--ink-primary)' }}
                  className="font-display text-base font-medium"
                >
                  单模块局部微调重编
                </h3>
                <button
                  type="button"
                  onClick={() => setRecompileBlockId(null)}
                  style={{ color: 'var(--ink-muted)' }}
                  className="rounded-full p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p style={{ color: 'var(--ink-muted)' }} className="text-xs leading-relaxed">
                仅重新编译当前交互模块（保留整篇其余内容与原文锚点），输入你的微调需求：
              </p>
              <textarea
                rows={3}
                value={recompilePrompt}
                onChange={(e) => setRecompilePrompt(e.target.value)}
                placeholder="例如：增加一个温度阈值开关，或把说明文字精简为更直白的工程口吻..."
                style={{
                  backgroundColor: 'var(--bg-surface-soft)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-primary)',
                }}
                className="w-full rounded-xl border p-3 text-xs focus:outline-none"
              />
              {recompileError && (
                <p style={{ color: 'var(--status-error)' }} className="text-xs">
                  {recompileError}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRecompileBlockId(null)}
                  disabled={recompiling}
                  style={{
                    backgroundColor: 'var(--bg-recessed)',
                    color: 'var(--ink-body)',
                  }}
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleRunBlockRecompile}
                  disabled={recompiling || !recompilePrompt.trim()}
                  style={{
                    backgroundColor: 'var(--theme-primary)',
                    color: 'var(--bg-canvas)',
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium disabled:opacity-50 cursor-pointer"
                >
                  {recompiling && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{recompiling ? '微调中...' : '局部重编'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
