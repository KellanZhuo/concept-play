import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { QuizBlockData } from '../schema/dsl';
import { LuminousStage } from './primitives/LuminousStage';
import { SourceAnchorBadge } from './primitives/SourceAnchorBadge';

export function QuizBlock({
  block,
  onSelectAnchor,
  onRequestRecompile,
}: {
  block: QuizBlockData;
  onSelectAnchor?: (anchorId: string) => void;
  onRequestRecompile?: (blockId: string) => void;
}) {
  const [selected, setSelected] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(selected).length;
  const correctCount = block.questions.filter(
    (q) => selected[q.id] === q.correctIndex,
  ).length;

  return (
    <LuminousStage
      id={`block-${block.id}`}
      title={block.title}
      subtitle={block.subtitle}
      narrativeLead={block.narrativeLead}
      epistemicMode={block.epistemicMode}
      epistemicNote={
        answeredCount > 0
          ? `当前已答 ${answeredCount} 题，答对 ${correctCount} / ${block.questions.length} 题。`
          : block.epistemicNote
      }
      sourceAnchorIds={block.sourceAnchorIds}
      onSelectAnchor={onSelectAnchor}
      onRequestRecompile={onRequestRecompile ? () => onRequestRecompile(block.id) : undefined}
    >
      <div data-interactive-zone="true" className="space-y-6">
        {block.questions.map((q, qIdx) => {
          const picked = selected[q.id];
          const hasPicked = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div key={q.id} className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <p
                  style={{ color: 'var(--ink-primary)' }}
                  className="font-medium text-sm leading-relaxed"
                >
                  {qIdx + 1}. {q.question}
                </p>
                {q.sourceAnchorId && (
                  <SourceAnchorBadge
                    anchorId={q.sourceAnchorId}
                    onSelect={onSelectAnchor}
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.choices.map((choice, cIdx) => {
                  const isThisPicked = picked === cIdx;
                  const isRightChoice = cIdx === q.correctIndex;

                  let bg = 'var(--bg-surface-soft)';
                  let border = 'var(--border-hairline)';
                  let color = 'var(--ink-body)';

                  if (hasPicked) {
                    if (isRightChoice) {
                      bg = 'var(--status-success-wash)';
                      border = 'var(--status-success)';
                      color = 'var(--ink-primary)';
                    } else if (isThisPicked) {
                      bg = 'var(--status-error-wash)';
                      border = 'var(--status-error)';
                      color = 'var(--ink-primary)';
                    } else {
                      bg = 'var(--bg-canvas)';
                      color = 'var(--ink-subtle)';
                    }
                  }

                  return (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() =>
                        setSelected((prev) => ({ ...prev, [q.id]: cIdx }))
                      }
                      style={{
                        backgroundColor: bg,
                        borderColor: border,
                        color,
                      }}
                      className="rounded-xl border px-4 py-3 text-left text-xs leading-relaxed flex items-center justify-between gap-2 cursor-pointer transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.98]"
                    >
                      <span>{choice}</span>
                      {hasPicked && isRightChoice && (
                        <CheckCircle2
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--status-success)' }}
                        />
                      )}
                      {hasPicked && isThisPicked && !isRightChoice && (
                        <XCircle
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--status-error)' }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasPicked && (
                <div
                  style={{
                    backgroundColor: isCorrect
                      ? 'var(--status-success-wash)'
                      : 'var(--status-warning-wash)',
                    color: 'var(--ink-primary)',
                  }}
                  className="rounded-xl px-4 py-3 text-xs leading-[1.7]"
                >
                  <span className="font-medium">
                    {isCorrect ? '回答正确：' : '核心解析：'}
                  </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </LuminousStage>
  );
}
