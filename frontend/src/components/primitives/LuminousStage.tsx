import type { ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { RefreshCw, ShieldCheck, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { EpistemicMode } from '../../schema/dsl';
import { SourceAnchorBadge } from './SourceAnchorBadge';

const EPISTEMIC_META: Record<
  EpistemicMode,
  { label: string; title: string; toneBg: string; toneColor: string }
> = {
  exact_formula: {
    label: '原文精确公式',
    title: '数值与公式严格对应原文推导或公开实测表',
    toneBg: 'var(--theme-wash)',
    toneColor: 'var(--theme-primary)',
  },
  empirical_fit: {
    label: '实测数据拟合',
    title: '基于原文汇报的多组实测数据点平滑插值',
    toneBg: 'var(--status-warning-wash)',
    toneColor: 'var(--status-warning)',
  },
  conceptual_model: {
    label: '机制状态推演',
    title: '定性状态流转与条件推演模型（非虚构打分）',
    toneBg: 'var(--bg-recessed)',
    toneColor: 'var(--ink-body)',
  },
};

export function LuminousStage({
  id,
  title,
  subtitle,
  narrativeLead,
  epistemicMode,
  epistemicNote,
  sourceAnchorIds,
  onSelectAnchor,
  onReset,
  onRequestRecompile,
  children,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  narrativeLead?: string;
  epistemicMode?: EpistemicMode;
  epistemicNote?: string;
  sourceAnchorIds?: string[];
  onSelectAnchor?: (anchorId: string) => void;
  onReset?: () => void;
  onRequestRecompile?: () => void;
  children: ReactNode;
}) {
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 220, damping: 28 });
  const rotateY = useSpring(rawRy, { stiffness: 220, damping: 28 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-interactive-zone="true"]')) {
      rawRx.set(0);
      rawRy.set(0);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    // Strictly clamped to ±2deg so reading & controls stay rock steady
    rawRx.set(-py * 3.6);
    rawRy.set(px * 3.6);
  };

  const handlePointerLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
  };

  const epistemic = epistemicMode ? EPISTEMIC_META[epistemicMode] : null;

  return (
    <section id={id} className="space-y-4">
      {/* Calm 65ch Editorial Narrative Lead-In */}
      {narrativeLead && (
        <div className="max-w-[65ch] mx-auto px-1 space-y-2">
          <p
            style={{ color: 'var(--ink-body)' }}
            className="text-[16.5px] leading-[1.75] font-normal"
          >
            {narrativeLead}
          </p>
        </div>
      )}

      {/* Elevated Luminous Interactive Chamber (Concentric 24px outer -> 16px inner) */}
      <motion.div
        data-flashlight-card="true"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX,
          rotateY,
          transformPerspective: 1200,
        }}
        initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ type: 'spring', stiffness: 210, damping: 26, mass: 0.9 }}
        className="cp-flashlight-stage rounded-[24px] p-5 sm:p-7"
      >
        <div className="cp-flashlight-overlay" aria-hidden="true" />

        {/* Quiet Editorial Header */}
        <div
          style={{ borderColor: 'var(--border-hairline)' }}
          className="relative z-10 flex flex-wrap items-start justify-between gap-4 pb-5 border-b"
        >
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {epistemic && (
                <span
                  title={epistemicNote || epistemic.title}
                  style={{
                    backgroundColor: epistemic.toneBg,
                    color: epistemic.toneColor,
                  }}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                >
                  <ShieldCheck className="w-3 h-3" />
                  {epistemic.label}
                </span>
              )}
              {sourceAnchorIds &&
                sourceAnchorIds.length > 0 &&
                sourceAnchorIds.map((aid) => (
                  <SourceAnchorBadge
                    key={aid}
                    anchorId={aid}
                    onSelect={onSelectAnchor}
                  />
                ))}
            </div>
            <h2
              style={{ color: 'var(--ink-primary)' }}
              className="font-display text-xl sm:text-[23px] font-medium tracking-[-0.02em] leading-snug"
            >
              {title}
            </h2>
            {subtitle && (
              <p
                style={{ color: 'var(--ink-muted)' }}
                className="text-sm leading-relaxed max-w-[64ch]"
              >
                {subtitle}
              </p>
            )}
          </div>

          <div
            data-interactive-zone="true"
            className="flex items-center gap-2 shrink-0"
          >
            {onRequestRecompile && (
              <button
                type="button"
                onClick={onRequestRecompile}
                style={{
                  backgroundColor: 'var(--bg-recessed)',
                  color: 'var(--ink-body)',
                  borderColor: 'var(--border-hairline)',
                }}
                className="inline-flex items-center gap-1.5 rounded-full border pl-3.5 pr-3 py-1.5 text-xs font-medium cursor-pointer transition-[transform,background-color] duration-150 ease-out hover:-translate-y-0.5 active:scale-97"
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--theme-primary)' }} />
                <span>局部微调</span>
              </button>
            )}
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--ink-body)',
                  boxShadow: 'var(--shadow-sm)',
                }}
                className="inline-flex items-center gap-1.5 rounded-full pl-3.5 pr-3 py-1.5 text-xs font-medium cursor-pointer transition-[transform,opacity] duration-150 ease-out hover:-translate-y-0.5 active:scale-97"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>重置</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Interactive Content */}
        <div className="relative z-10 pt-5">{children}</div>

        {/* Optional Epistemic Footnote */}
        {epistemicNote && (
          <div
            style={{
              color: 'var(--ink-muted)',
              borderColor: 'var(--border-hairline)',
            }}
            className="relative z-10 mt-5 pt-3.5 border-t flex items-center gap-2 text-xs"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--theme-primary)' }} />
            <span>{epistemicNote}</span>
          </div>
        )}
      </motion.div>
    </section>
  );
}
