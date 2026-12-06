import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, CornerDownLeft, X } from 'lucide-react';
import type { SourcePassage } from '../../schema/dsl';

export function SourceGroundingDrawer({
  open,
  passages,
  activeAnchorId,
  sourceSummary,
  onClose,
  onJumpToAnchorBlock,
}: {
  open: boolean;
  passages: SourcePassage[];
  activeAnchorId: string | null;
  sourceSummary: string;
  onClose: () => void;
  onJumpToAnchorBlock?: (anchorId: string) => void;
}) {
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!open || !activeAnchorId) return;
    const node = itemRefs.current[activeAnchorId];
    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [open, activeAnchorId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="source-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={onClose}
            style={{ backgroundColor: 'rgba(20, 20, 19, 0.28)' }}
            className="fixed inset-0 z-40 backdrop-blur-[2px]"
          />

          <motion.aside
            key="source-drawer"
            role="dialog"
            aria-label="原文证据溯源对照"
            initial={{ x: '100%', opacity: 0.85 }}
            animate={{
              x: 0,
              opacity: 1,
              transition: { type: 'spring', stiffness: 310, damping: 32 },
            }}
            exit={{
              x: '100%',
              opacity: 0.8,
              // Exit duration ~70% of enter duration for crisp dismissal
              transition: { duration: 0.24, ease: [0.3, 0, 1, 1] },
            }}
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-strong)',
              boxShadow: 'var(--shadow-lg)',
            }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-lg border-l flex flex-col"
          >
            {/* Header */}
            <div
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface-soft)',
              }}
              className="px-6 py-4 border-b flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BookOpen
                  className="w-4 h-4 shrink-0"
                  style={{ color: 'var(--theme-primary)' }}
                />
                <div className="min-w-0">
                  <h2
                    style={{ color: 'var(--ink-primary)' }}
                    className="font-display text-base font-medium truncate"
                  >
                    原文溯源对照
                  </h2>
                  <p
                    style={{ color: 'var(--ink-muted)' }}
                    className="text-xs truncate"
                  >
                    {sourceSummary}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="关闭原文对照"
                style={{
                  backgroundColor: 'var(--bg-recessed)',
                  color: 'var(--ink-body)',
                }}
                className="rounded-full p-2 cursor-pointer transition-transform duration-150 ease-out active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Passages Stream */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {passages.length === 0 ? (
                <p style={{ color: 'var(--ink-muted)' }} className="text-sm">
                  当前文档未附带分段原文摘录。
                </p>
              ) : (
                passages.map((p) => {
                  const isActive = activeAnchorId === p.id;
                  return (
                    <div
                      key={p.id}
                      ref={(el) => {
                        itemRefs.current[p.id] = el;
                      }}
                      style={{
                        backgroundColor: isActive
                          ? 'var(--theme-wash)'
                          : 'var(--bg-surface-soft)',
                        borderColor: isActive
                          ? 'var(--theme-primary)'
                          : 'var(--border-hairline)',
                      }}
                      className="rounded-2xl border p-4 space-y-2.5 transition-[background-color,border-color] duration-200 ease-out"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={{
                            backgroundColor: isActive
                              ? 'var(--theme-primary)'
                              : 'var(--bg-recessed)',
                            color: isActive
                              ? 'var(--bg-canvas)'
                              : 'var(--ink-primary)',
                          }}
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-mono-code font-medium"
                        >
                          {p.label}
                        </span>

                        {onJumpToAnchorBlock && (
                          <button
                            type="button"
                            onClick={() => onJumpToAnchorBlock(p.id)}
                            style={{ color: 'var(--theme-primary)' }}
                            className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer hover:underline"
                          >
                            <CornerDownLeft className="w-3.5 h-3.5" />
                            定位到交互实验
                          </button>
                        )}
                      </div>

                      <p
                        style={{ color: 'var(--ink-body)' }}
                        className="text-sm leading-[1.72]"
                      >
                        {p.excerpt}
                      </p>

                      {p.highlightQuote && (
                        <blockquote
                          style={{
                            borderColor: 'var(--theme-primary)',
                            backgroundColor: 'var(--bg-canvas)',
                            color: 'var(--ink-primary)',
                          }}
                          className="border-l-2 rounded-r-lg px-3 py-2 text-xs leading-relaxed font-medium"
                        >
                          “{p.highlightQuote}”
                        </blockquote>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
