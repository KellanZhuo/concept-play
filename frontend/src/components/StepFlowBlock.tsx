import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { StepFlowBlockData } from '../schema/dsl';
import { LuminousStage } from './primitives/LuminousStage';
import { SourceAnchorBadge } from './primitives/SourceAnchorBadge';

export function StepFlowBlock({
  block,
  onSelectAnchor,
  onRequestRecompile,
}: {
  block: StepFlowBlockData;
  onSelectAnchor?: (anchorId: string) => void;
  onRequestRecompile?: (blockId: string) => void;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setActiveIdx(0);
    setPlaying(false);
  }, [block.id]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => {
        if (prev + 1 >= block.steps.length) {
          setPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, [playing, block.steps.length]);

  const current = block.steps[activeIdx] ?? block.steps[0];

  return (
    <LuminousStage
      id={`block-${block.id}`}
      title={block.title}
      subtitle={block.subtitle}
      narrativeLead={block.narrativeLead}
      epistemicMode={block.epistemicMode}
      epistemicNote={block.epistemicNote}
      sourceAnchorIds={block.sourceAnchorIds}
      onSelectAnchor={onSelectAnchor}
      onRequestRecompile={onRequestRecompile ? () => onRequestRecompile(block.id) : undefined}
    >
      <div className="space-y-5">
        {/* Step Navigation Bar + Auto-Play Controls */}
        <div
          data-interactive-zone="true"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            {block.steps.map((step, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setActiveIdx(idx);
                  }}
                  style={{
                    color: isActive ? 'var(--bg-canvas)' : 'var(--ink-body)',
                    borderColor: isActive
                      ? 'var(--theme-primary)'
                      : 'var(--border-hairline)',
                  }}
                  className="relative rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors duration-150 ease-out"
                >
                  {isActive && (
                    <motion.span
                      layoutId={`step-pill-${block.id}`}
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      style={{ backgroundColor: 'var(--theme-primary)' }}
                      className="absolute inset-0 rounded-full -z-10"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{step.badge || `Step ${idx + 1}`}</span>
                    {step.metricTag && (
                      <span className="opacity-75 font-mono-code text-[11px]">
                        {step.metricTag}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveIdx((i) => Math.max(0, i - 1));
              }}
              disabled={activeIdx === 0}
              aria-label="上一步"
              style={{
                backgroundColor: 'var(--bg-recessed)',
                color: 'var(--ink-body)',
              }}
              className="rounded-full p-2 disabled:opacity-35 cursor-pointer transition-transform duration-150 ease-out active:scale-95"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              style={{
                backgroundColor: playing ? 'var(--theme-primary)' : 'var(--bg-recessed)',
                color: playing ? 'var(--bg-canvas)' : 'var(--ink-primary)',
              }}
              className="inline-flex items-center gap-1.5 rounded-full pl-3.5 pr-3 py-1.5 text-xs font-medium cursor-pointer transition-[transform,background-color] duration-150 ease-out active:scale-97"
            >
              {playing ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 translate-x-[0.5px]" />
              )}
              <span>{playing ? '暂停演进' : '自动推演'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveIdx((i) => Math.min(block.steps.length - 1, i + 1));
              }}
              disabled={activeIdx === block.steps.length - 1}
              aria-label="下一步"
              style={{
                backgroundColor: 'var(--bg-recessed)',
                color: 'var(--ink-body)',
              }}
              className="rounded-full p-2 disabled:opacity-35 cursor-pointer transition-transform duration-150 ease-out active:scale-95"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Active Step Detail Stage (popLayout blur-fade) */}
        <div className="relative">
          <AnimatePresence mode="popLayout" initial={false}>
            {current && (
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(2px)' }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  backgroundColor: 'var(--bg-surface-soft)',
                  borderColor: 'var(--border-hairline)',
                }}
                className="rounded-2xl border p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3
                      style={{ color: 'var(--ink-primary)' }}
                      className="text-base font-medium"
                    >
                      {current.title}
                    </h3>
                    {current.sourceAnchorId && (
                      <SourceAnchorBadge
                        anchorId={current.sourceAnchorId}
                        onSelect={onSelectAnchor}
                      />
                    )}
                  </div>
                  <span
                    style={{ color: 'var(--ink-subtle)' }}
                    className="text-xs font-mono-code tabular-nums"
                  >
                    {activeIdx + 1} / {block.steps.length}
                  </span>
                </div>

                <p
                  style={{ color: 'var(--ink-body)' }}
                  className="text-sm leading-[1.72] max-w-[68ch]"
                >
                  {current.detail}
                </p>

                {(current.inputExample || current.outputExample) && (
                  <div
                    data-interactive-zone="true"
                    className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1"
                  >
                    {current.inputExample && (
                      <div
                        style={{
                          backgroundColor: 'var(--bg-obsidian)',
                          color: 'var(--ink-on-obsidian)',
                        }}
                        className="rounded-xl p-3.5 space-y-1"
                      >
                        <div
                          style={{ color: 'var(--ink-on-obsidian-muted)' }}
                          className="text-[11px] font-medium"
                        >
                          输入状态
                        </div>
                        <div className="text-xs font-mono-code leading-relaxed">
                          {current.inputExample}
                        </div>
                      </div>
                    )}
                    {current.outputExample && (
                      <div
                        style={{
                          backgroundColor: 'var(--bg-obsidian-elevated)',
                          color: 'var(--ink-on-obsidian)',
                          borderColor: 'var(--theme-rim)',
                        }}
                        className="rounded-xl border p-3.5 space-y-1"
                      >
                        <div
                          style={{ color: 'var(--ink-on-obsidian-muted)' }}
                          className="text-[11px] font-medium"
                        >
                          转换输出
                        </div>
                        <div className="text-xs font-mono-code leading-relaxed">
                          {current.outputExample}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </LuminousStage>
  );
}
