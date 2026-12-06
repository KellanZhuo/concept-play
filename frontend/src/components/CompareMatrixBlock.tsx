import { useState } from 'react';
import type { CompareMatrixBlockData } from '../schema/dsl';
import { LuminousStage } from './primitives/LuminousStage';

export function CompareMatrixBlock({
  block,
  onSelectAnchor,
  onRequestRecompile,
}: {
  block: CompareMatrixBlockData;
  onSelectAnchor?: (anchorId: string) => void;
  onRequestRecompile?: (blockId: string) => void;
}) {
  const [focusKey, setFocusKey] = useState<string>('all');

  const sortedOptions = block.factualOnly
    ? block.options
    : [...block.options].sort((a, b) => {
        if (focusKey === 'all') return 0;
        return (b.scores?.[focusKey] ?? 0) - (a.scores?.[focusKey] ?? 0);
      });

  return (
    <LuminousStage
      id={`block-${block.id}`}
      title={block.title}
      subtitle={block.subtitle}
      narrativeLead={block.narrativeLead}
      epistemicMode={block.epistemicMode || (block.factualOnly ? 'conceptual_model' : 'empirical_fit')}
      epistemicNote={
        block.epistemicNote ||
        (block.factualOnly ? '基于原文事实的定性机制对照，不附加主观虚构星级评分。' : undefined)
      }
      sourceAnchorIds={block.sourceAnchorIds}
      onSelectAnchor={onSelectAnchor}
      onRequestRecompile={onRequestRecompile ? () => onRequestRecompile(block.id) : undefined}
    >
      <div className="space-y-4">
        {!block.factualOnly && (
          <div
            data-interactive-zone="true"
            className="flex flex-wrap items-center gap-2"
          >
            <span style={{ color: 'var(--ink-muted)' }} className="text-xs">
              按维度聚焦排序：
            </span>
            <button
              type="button"
              onClick={() => setFocusKey('all')}
              style={{
                backgroundColor:
                  focusKey === 'all' ? 'var(--theme-primary)' : 'var(--bg-recessed)',
                color:
                  focusKey === 'all' ? 'var(--bg-canvas)' : 'var(--ink-body)',
              }}
              className="rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors duration-150 ease-out"
            >
              全部均衡
            </button>
            {block.dimensions.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setFocusKey(d.key)}
                style={{
                  backgroundColor:
                    focusKey === d.key ? 'var(--theme-primary)' : 'var(--bg-recessed)',
                  color:
                    focusKey === d.key ? 'var(--bg-canvas)' : 'var(--ink-body)',
                }}
                className="rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors duration-150 ease-out"
              >
                {d.label}
              </button>
            ))}
          </div>
        )}

        <div data-interactive-zone="true" className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-muted)',
                }}
                className="border-b text-xs"
              >
                <th className="py-3 pr-4 font-medium w-48">方案与路线</th>
                {block.dimensions.map((d) => (
                  <th
                    key={d.key}
                    style={{
                      color: focusKey === d.key ? 'var(--theme-primary)' : 'var(--ink-muted)',
                    }}
                    className="py-3 px-3 font-medium"
                  >
                    {d.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedOptions.map((opt) => (
                <tr
                  key={opt.id}
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: opt.recommended ? 'var(--theme-wash)' : 'transparent',
                  }}
                  className="border-b last:border-b-0"
                >
                  <td className="py-4 pr-4 pl-2 align-top rounded-l-xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        style={{ color: 'var(--ink-primary)' }}
                        className="font-medium"
                      >
                        {opt.name}
                      </span>
                      {opt.recommended && (
                        <span
                          style={{
                            backgroundColor: 'var(--theme-primary)',
                            color: 'var(--bg-canvas)',
                          }}
                          className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                        >
                          重点路线
                        </span>
                      )}
                    </div>
                    <div
                      style={{ color: 'var(--ink-muted)' }}
                      className="text-xs mt-1 leading-snug"
                    >
                      {opt.tagline}
                    </div>
                  </td>

                  {block.dimensions.map((d) => {
                    const score = opt.scores?.[d.key];
                    const note = opt.notes[d.key] ?? '';
                    return (
                      <td
                        key={d.key}
                        className="py-4 px-3 align-top"
                      >
                        {!block.factualOnly && typeof score === 'number' && (
                          <div className="flex items-center gap-1 mb-1.5">
                            {[1, 2, 3, 4, 5].map((dot) => (
                              <span
                                key={dot}
                                style={{
                                  backgroundColor:
                                    dot <= score
                                      ? 'var(--theme-primary)'
                                      : 'var(--bg-strong)',
                                }}
                                className="h-1.5 w-4 rounded-full"
                              />
                            ))}
                            <span
                              style={{ color: 'var(--ink-subtle)' }}
                              className="ml-1 text-[11px] font-mono-code tabular-nums"
                            >
                              {score}/5
                            </span>
                          </div>
                        )}
                        <p
                          style={{ color: 'var(--ink-body)' }}
                          className="text-xs leading-[1.65]"
                        >
                          {note}
                        </p>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </LuminousStage>
  );
}
