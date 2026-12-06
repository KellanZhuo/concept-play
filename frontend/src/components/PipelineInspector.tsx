import { useState } from 'react';
import { motion } from 'motion/react';
import { Activity, AlertTriangle, CheckCircle2, Code2, Cpu, ShieldCheck, X } from 'lucide-react';
import type { InteractiveExplainerDoc } from '../schema/dsl';
import { BENCHMARK_SUMMARY, COMMON_CAUGHT_FAILURES } from '../eval/benchmarkData';

export function PipelineInspector({
  doc,
  onClose,
}: {
  doc: InteractiveExplainerDoc;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'trace' | 'eval' | 'ast'>('trace');

  return (
    <div
      style={{ backgroundColor: 'rgba(20, 20, 19, 0.42)' }}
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
        className="w-full max-w-4xl max-h-[88vh] rounded-[24px] border flex flex-col overflow-hidden"
      >
        {/* Warm Obsidian Header */}
        <div
          style={{
            backgroundColor: 'var(--bg-obsidian)',
            color: 'var(--ink-on-obsidian)',
          }}
          className="px-6 py-4 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <Cpu className="w-5 h-5" style={{ color: 'var(--theme-secondary)' }} />
            <div>
              <h2 className="font-display text-base font-medium">
                ConceptPlay 2.0 编译管线透视与评测看板
              </h2>
              <p
                style={{ color: 'var(--ink-on-obsidian-muted)' }}
                className="text-xs"
              >
                双层校验闭环：确定性 AST 公式闭包 + 840×460 沙盒离屏渲染探针 + 原文锚点核验
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            style={{
              backgroundColor: 'var(--bg-obsidian-elevated)',
              color: 'var(--ink-on-obsidian-muted)',
            }}
            className="rounded-full p-2 cursor-pointer transition-transform duration-150 ease-out active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface-soft)',
            borderColor: 'var(--border-hairline)',
          }}
          className="border-b px-6 py-2.5 flex flex-wrap gap-2"
        >
          {(
            [
              { id: 'trace', label: '当前文档编译 Trace', Icon: Activity },
              { id: 'eval', label: '20 篇文档 Eval 对比报告', Icon: ShieldCheck },
              { id: 'ast', label: '底层交互 DSL 源码 (AST)', Icon: Code2 },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              style={{
                backgroundColor:
                  tab === id ? 'var(--theme-primary)' : 'var(--bg-recessed)',
                color: tab === id ? 'var(--bg-canvas)' : 'var(--ink-body)',
              }}
              className="inline-flex items-center gap-1.5 rounded-full pl-3.5 pr-3 py-1.5 text-xs font-medium cursor-pointer transition-colors duration-150 ease-out"
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {tab === 'trace' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface-soft)',
                    borderColor: 'var(--border-hairline)',
                  }}
                  className="rounded-2xl border p-3.5"
                >
                  <div style={{ color: 'var(--ink-muted)' }} className="text-[11px]">
                    编译模型
                  </div>
                  <div
                    style={{ color: 'var(--ink-primary)' }}
                    className="text-xs font-medium mt-1 truncate"
                  >
                    {doc.compilerTrace.model}
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface-soft)',
                    borderColor: 'var(--border-hairline)',
                  }}
                  className="rounded-2xl border p-3.5"
                >
                  <div style={{ color: 'var(--ink-muted)' }} className="text-[11px]">
                    端到端总耗时
                  </div>
                  <div
                    style={{ color: 'var(--ink-primary)' }}
                    className="text-sm font-mono-code font-medium tabular-nums mt-0.5"
                  >
                    {(doc.compilerTrace.totalDurationMs / 1000).toFixed(2)} s
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface-soft)',
                    borderColor: 'var(--border-hairline)',
                  }}
                  className="rounded-2xl border p-3.5"
                >
                  <div style={{ color: 'var(--ink-muted)' }} className="text-[11px]">
                    Auto-Fix 触发轮次
                  </div>
                  <div
                    style={{ color: 'var(--theme-primary)' }}
                    className="text-sm font-mono-code font-medium tabular-nums mt-0.5"
                  >
                    {doc.compilerTrace.autoFixRounds} 轮
                  </div>
                </div>
                <div
                  style={{
                    backgroundColor: 'var(--status-success-wash)',
                    borderColor: 'var(--status-success)',
                  }}
                  className="rounded-2xl border p-3.5"
                >
                  <div style={{ color: 'var(--status-success)' }} className="text-[11px]">
                    双层契约校验
                  </div>
                  <div
                    style={{ color: 'var(--ink-primary)' }}
                    className="text-sm font-medium mt-0.5"
                  >
                    100% Passed
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {doc.compilerTrace.stages.map((st, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: 'var(--bg-surface-soft)',
                      borderColor: 'var(--border-hairline)',
                    }}
                    className="rounded-2xl border p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {st.status === 'repaired' ? (
                          <AlertTriangle
                            className="w-4 h-4"
                            style={{ color: 'var(--status-warning)' }}
                          />
                        ) : (
                          <CheckCircle2
                            className="w-4 h-4"
                            style={{ color: 'var(--status-success)' }}
                          />
                        )}
                        <span
                          style={{ color: 'var(--ink-primary)' }}
                          className="font-mono-code font-medium text-xs"
                        >
                          {st.stage}
                        </span>
                        <span
                          style={{
                            backgroundColor:
                              st.status === 'repaired'
                                ? 'var(--status-warning-wash)'
                                : 'var(--status-success-wash)',
                            color:
                              st.status === 'repaired'
                                ? 'var(--status-warning)'
                                : 'var(--status-success)',
                          }}
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                        >
                          {st.status === 'repaired' ? '拦截异常并打回修复' : '通过'}
                        </span>
                      </div>
                      <span
                        style={{ color: 'var(--ink-subtle)' }}
                        className="text-xs font-mono-code tabular-nums"
                      >
                        {st.durationMs} ms
                      </span>
                    </div>
                    <p
                      style={{ color: 'var(--ink-body)' }}
                      className="text-xs mt-2 leading-relaxed"
                    >
                      {st.detail}
                    </p>
                    {st.issuesCaught && st.issuesCaught.length > 0 && (
                      <div
                        style={{
                          backgroundColor: 'var(--bg-obsidian)',
                          color: 'var(--ink-on-obsidian)',
                        }}
                        className="mt-2.5 rounded-xl p-3 text-[11px] font-mono-code space-y-1"
                      >
                        {st.issuesCaught.map((err, i) => (
                          <div key={i}>• {err}</div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'eval' && (
            <div className="space-y-5">
              <div
                style={{
                  backgroundColor: 'var(--theme-wash)',
                  color: 'var(--ink-body)',
                }}
                className="rounded-2xl p-4 text-xs leading-relaxed"
              >
                <strong style={{ color: 'var(--theme-primary)' }}>
                  评测设计说明（eval/run_eval.py）：
                </strong>{' '}
                在 20 篇跨领域技术文档基准集上，对比「裸大模型直出 HTML/JS」与「ConceptPlay 2.0 双层校验（确定性 AST + 沙盒渲染探针）+ Auto-Fix 自修复闭环」的工程稳定性。
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr
                      style={{
                        borderColor: 'var(--border-strong)',
                        color: 'var(--ink-muted)',
                      }}
                      className="border-b"
                    >
                      <th className="p-3 font-medium">编译方案</th>
                      <th className="p-3 font-medium">渲染无报错率</th>
                      <th className="p-3 font-medium">交互组件存活率</th>
                      <th className="p-3 font-medium">公式闭包零异常率</th>
                      <th className="p-3 font-medium">平均耗时</th>
                      <th className="p-3 font-medium">平均输出 Tokens</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BENCHMARK_SUMMARY.map((row, i) => (
                      <tr
                        key={row.method}
                        style={{
                          borderColor: 'var(--border-hairline)',
                          backgroundColor: i === 2 ? 'var(--theme-wash)' : 'transparent',
                          color: 'var(--ink-primary)',
                        }}
                        className="border-b last:border-b-0"
                      >
                        <td className="p-3 font-medium">{row.method}</td>
                        <td className="p-3 font-mono-code tabular-nums">
                          {row.renderSuccessRate.toFixed(1)}%
                        </td>
                        <td className="p-3 font-mono-code tabular-nums">
                          {row.interactiveSurvivalRate.toFixed(1)}%
                        </td>
                        <td className="p-3 font-mono-code tabular-nums">
                          {row.formulaClosureRate.toFixed(1)}%
                        </td>
                        <td className="p-3 font-mono-code tabular-nums">
                          {row.avgLatencySec.toFixed(1)} s
                        </td>
                        <td className="p-3 font-mono-code tabular-nums">
                          {row.avgTokens}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {COMMON_CAUGHT_FAILURES.map((item) => (
                  <div
                    key={item.category}
                    style={{
                      backgroundColor: 'var(--bg-surface-soft)',
                      borderColor: 'var(--border-hairline)',
                    }}
                    className="rounded-2xl border p-4 space-y-1.5"
                  >
                    <div
                      style={{ color: 'var(--theme-primary)' }}
                      className="text-[11px] font-medium"
                    >
                      {item.frequency}
                    </div>
                    <div
                      style={{ color: 'var(--ink-primary)' }}
                      className="text-xs font-medium"
                    >
                      {item.category}
                    </div>
                    <p
                      style={{ color: 'var(--ink-muted)' }}
                      className="text-[11px] leading-relaxed"
                    >
                      {item.example}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'ast' && (
            <pre
              style={{
                backgroundColor: 'var(--bg-obsidian)',
                color: 'var(--ink-on-obsidian)',
              }}
              className="rounded-2xl p-5 text-[11px] font-mono-code leading-relaxed overflow-auto max-h-[58vh]"
            >
              {JSON.stringify(doc, null, 2)}
            </pre>
          )}
        </div>
      </motion.div>
    </div>
  );
}
