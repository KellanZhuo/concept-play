import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { DeepDiveCardsBlockData } from '../schema/dsl';
import { LuminousStage } from './primitives/LuminousStage';
import { SourceAnchorBadge } from './primitives/SourceAnchorBadge';

export function DeepDiveCardsBlock({
  block,
  onSelectAnchor,
  onRequestRecompile,
}: {
  block: DeepDiveCardsBlockData;
  onSelectAnchor?: (anchorId: string) => void;
  onRequestRecompile?: (blockId: string) => void;
}) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    [block.cards[0]?.id ?? '']: true,
  });

  const toggle = (id: string) =>
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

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
      <div
        data-interactive-zone="true"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {block.cards.map((card) => {
          const isOpen = !!openIds[card.id];
          return (
            <div
              key={card.id}
              style={{
                backgroundColor: isOpen
                  ? 'var(--bg-canvas)'
                  : 'var(--bg-surface-soft)',
                borderColor: isOpen
                  ? 'var(--theme-rim)'
                  : 'var(--border-hairline)',
              }}
              className="rounded-2xl border overflow-hidden transition-[background-color,border-color] duration-200 ease-out"
            >
              <button
                type="button"
                onClick={() => toggle(card.id)}
                className="w-full p-4 text-left flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{
                        backgroundColor: 'var(--theme-wash)',
                        color: 'var(--theme-primary)',
                      }}
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                    >
                      {card.tag}
                    </span>
                    {card.sourceAnchorId && (
                      <SourceAnchorBadge
                        anchorId={card.sourceAnchorId}
                        onSelect={onSelectAnchor}
                      />
                    )}
                  </div>
                  <h3
                    style={{ color: 'var(--ink-primary)' }}
                    className="font-medium text-sm leading-snug"
                  >
                    {card.title}
                  </h3>
                  <p
                    style={{ color: 'var(--ink-muted)' }}
                    className="text-xs leading-relaxed"
                  >
                    {card.oneLiner}
                  </p>
                </div>
                <ChevronDown
                  style={{
                    color: isOpen ? 'var(--theme-primary)' : 'var(--ink-subtle)',
                  }}
                  className={`w-4 h-4 shrink-0 mt-1 transition-transform duration-200 ease-out ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    style={{
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--ink-body)',
                    }}
                    className="px-4 pb-4 pt-3 border-t space-y-3 text-xs leading-[1.7]"
                  >
                    <p>{card.deepExplanation}</p>
                    {card.formulaOrCode && (
                      <pre
                        style={{
                          backgroundColor: 'var(--bg-obsidian)',
                          color: 'var(--ink-on-obsidian)',
                        }}
                        className="rounded-xl p-3 font-mono-code text-[11px] overflow-x-auto"
                      >
                        {card.formulaOrCode}
                      </pre>
                    )}
                    {card.sourceQuote && (
                      <blockquote
                        style={{
                          borderColor: 'var(--theme-primary)',
                          color: 'var(--ink-muted)',
                        }}
                        className="border-l-2 pl-3 italic"
                      >
                        原文依据：{card.sourceQuote}
                      </blockquote>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </LuminousStage>
  );
}
