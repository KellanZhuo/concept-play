import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { evaluateSafeFormula, type SimulatorBlockData } from '../schema/dsl';
import { LuminousStage } from './primitives/LuminousStage';
import { TactileSlider } from './primitives/TactileSlider';

export function SimulatorBlock({
  block,
  onSelectAnchor,
  onRequestRecompile,
}: {
  block: SimulatorBlockData;
  onSelectAnchor?: (anchorId: string) => void;
  onRequestRecompile?: (blockId: string) => void;
}) {
  const initialVars = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of block.params) map[p.id] = p.defaultValue;
    return map;
  }, [block]);

  const [vars, setVars] = useState<Record<string, number>>(initialVars);

  const computedOutputs = useMemo(() => {
    return block.outputs.map((out) => {
      let val = 0;
      try {
        val = evaluateSafeFormula(out.formula, vars);
      } catch {
        val = 0;
      }
      const digits = out.precision ?? 1;
      const formatted =
        Number.isInteger(val) && digits === 0 ? String(val) : val.toFixed(digits);
      return { ...out, raw: val, formatted };
    });
  }, [block.outputs, vars]);

  const sweepParam =
    block.params.find((p) => p.id === block.sweepParamId) ?? block.params[0];

  const sweepPoints = useMemo(() => {
    if (!sweepParam) return [];
    const points: number[] = [];
    const span = sweepParam.max - sweepParam.min;
    const rawSteps = Math.round(span / sweepParam.step);
    if (rawSteps <= 16 && rawSteps >= 2) {
      const stride = rawSteps > 10 ? 2 : 1;
      for (let i = 0; i <= rawSteps; i += stride) {
        points.push(Number((sweepParam.min + i * sweepParam.step).toFixed(4)));
      }
      if (points[points.length - 1] !== sweepParam.max) {
        points.push(sweepParam.max);
      }
    } else {
      const count = 9;
      for (let i = 0; i < count; i++) {
        const raw = sweepParam.min + (span * i) / (count - 1);
        points.push(
          Number.isInteger(sweepParam.step)
            ? Math.round(raw)
            : Number(raw.toFixed(2)),
        );
      }
    }
    return points;
  }, [sweepParam]);

  const chartData = useMemo(() => {
    if (!sweepParam) return [];
    return sweepPoints.map((xVal) => {
      const env = { ...vars, [sweepParam.id]: xVal };
      const values = block.chartSeries.map((s) => {
        try {
          return evaluateSafeFormula(s.formula, env);
        } catch {
          return 0;
        }
      });
      return { x: xVal, values };
    });
  }, [block.chartSeries, sweepParam, sweepPoints, vars]);

  const maxY = useMemo(() => {
    let m = 1;
    for (const pt of chartData) {
      for (const v of pt.values) if (v > m) m = v;
    }
    return m * 1.12;
  }, [chartData]);

  const minY = useMemo(() => {
    let m = 0;
    for (const pt of chartData) {
      for (const v of pt.values) if (v < m) m = v;
    }
    return m < 0 ? m * 1.1 : 0;
  }, [chartData]);

  const currentSweepValue = sweepParam ? vars[sweepParam.id] : 0;
  const W = 540;
  const H = 220;
  const PAD = { top: 18, right: 22, bottom: 32, left: 46 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const xOf = (idx: number) =>
    PAD.left + (chartData.length > 1 ? (idx / (chartData.length - 1)) * plotW : plotW / 2);
  const yOf = (val: number) => {
    const span = Math.max(1e-6, maxY - minY);
    return PAD.top + plotH - ((val - minY) / span) * plotH;
  };

  const seriesStrokes = ['var(--theme-primary)', 'var(--theme-secondary)', 'var(--ink-muted)'];

  return (
    <LuminousStage
      id={`block-${block.id}`}
      title={block.title}
      subtitle={block.subtitle}
      narrativeLead={block.narrativeLead}
      epistemicMode={block.epistemicMode || 'empirical_fit'}
      epistemicNote={block.epistemicNote}
      sourceAnchorIds={block.sourceAnchorIds}
      onSelectAnchor={onSelectAnchor}
      onReset={() => setVars(initialVars)}
      onRequestRecompile={onRequestRecompile ? () => onRequestRecompile(block.id) : undefined}
    >
      <div className="space-y-6">
        {block.intuition && (
          <p
            style={{ color: 'var(--ink-body)' }}
            className="text-sm leading-[1.7] max-w-[66ch]"
          >
            {block.intuition}
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sliders */}
          <div className="lg:col-span-5 space-y-5">
            {block.params.map((p) => (
              <TactileSlider
                key={p.id}
                id={`param-${block.id}-${p.id}`}
                label={p.label}
                value={vars[p.id] ?? p.defaultValue}
                min={p.min}
                max={p.max}
                step={p.step}
                unit={p.unit}
                description={p.description}
                isSweep={sweepParam?.id === p.id}
                onChange={(next) => setVars((prev) => ({ ...prev, [p.id]: next }))}
              />
            ))}
          </div>

          {/* KPI Readouts + Warm Luminous SVG Chart */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {computedOutputs.map((out) => (
                <div
                  key={out.id}
                  style={{
                    backgroundColor: out.highlight
                      ? 'var(--theme-wash)'
                      : 'var(--bg-surface-soft)',
                    borderColor: out.highlight
                      ? 'var(--theme-rim)'
                      : 'var(--border-hairline)',
                  }}
                  className="rounded-2xl border p-3.5 space-y-1"
                >
                  <div
                    style={{
                      color: out.highlight ? 'var(--theme-primary)' : 'var(--ink-muted)',
                    }}
                    className="text-xs font-medium"
                  >
                    {out.label}
                  </div>
                  <div
                    style={{
                      color: out.highlight ? 'var(--theme-primary)' : 'var(--ink-primary)',
                    }}
                    className="text-xl font-mono-code font-medium tabular-nums"
                  >
                    {out.formatted}
                    {out.unit && <span className="text-xs ml-1 font-normal">{out.unit}</span>}
                  </div>
                  {out.interpretation && (
                    <div
                      style={{ color: 'var(--ink-muted)' }}
                      className="text-[11px] leading-snug"
                    >
                      {out.interpretation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div
              data-interactive-zone="true"
              style={{
                backgroundColor: 'var(--bg-surface-soft)',
                borderColor: 'var(--border-hairline)',
              }}
              className="rounded-2xl border p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span style={{ color: 'var(--ink-body)' }} className="font-medium">
                  {block.chartYLabel}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {block.chartSeries.map((s, sIdx) => (
                    <span
                      key={s.label}
                      style={{ color: 'var(--ink-muted)' }}
                      className="inline-flex items-center gap-1.5 text-[11px]"
                    >
                      <span
                        style={{ backgroundColor: seriesStrokes[sIdx % seriesStrokes.length] }}
                        className="w-2.5 h-2.5 rounded-full"
                      />
                      {s.label}
                    </span>
                  ))}
                </div>
              </div>

              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-auto block"
                role="img"
                aria-label={block.chartYLabel}
              >
                <defs>
                  <linearGradient id={`sim-wash-${block.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="var(--theme-primary)" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="var(--theme-primary)" stopOpacity="0.01" />
                  </linearGradient>
                  <filter id={`sim-glow-${block.id}`} x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const yVal = minY + (maxY - minY) * t;
                  const y = yOf(yVal);
                  return (
                    <g key={t}>
                      <line
                        x1={PAD.left}
                        x2={W - PAD.right}
                        y1={y}
                        y2={y}
                        stroke="var(--border-hairline)"
                        strokeDasharray="3 4"
                      />
                      <text
                        x={PAD.left - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="11"
                        fill="var(--ink-subtle)"
                        className="tabular-nums"
                      >
                        {yVal >= 100 ? Math.round(yVal) : yVal.toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {block.chartSeries.map((s, sIdx) => {
                  const stroke = seriesStrokes[sIdx % seriesStrokes.length];
                  const pts = chartData.map((pt, i) => `${xOf(i).toFixed(1)},${yOf(pt.values[sIdx]).toFixed(1)}`);
                  const areaD =
                    pts.length > 1
                      ? `M ${xOf(0).toFixed(1)},${yOf(minY).toFixed(1)} L ${pts.join(' L ')} L ${xOf(pts.length - 1).toFixed(1)},${yOf(minY).toFixed(1)} Z`
                      : '';
                  return (
                    <g key={s.label}>
                      {sIdx === 0 && areaD && (
                        <path d={areaD} fill={`url(#sim-wash-${block.id})`} />
                      )}
                      <polyline
                        fill="none"
                        stroke={stroke}
                        strokeWidth={sIdx === 0 ? 2.5 : 2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={pts.join(' ')}
                      />
                      {chartData.map((pt, i) => {
                        const isCur = Math.abs(pt.x - currentSweepValue) < 1e-6;
                        return (
                          <circle
                            key={i}
                            cx={xOf(i)}
                            cy={yOf(pt.values[sIdx])}
                            r={isCur ? 5.5 : 3}
                            fill={isCur ? stroke : 'var(--bg-canvas)'}
                            stroke={stroke}
                            strokeWidth={isCur ? 2 : 1.75}
                            filter={isCur ? `url(#sim-glow-${block.id})` : undefined}
                          />
                        );
                      })}
                    </g>
                  );
                })}

                {chartData.map((pt, i) => (
                  <text
                    key={i}
                    x={xOf(i)}
                    y={H - 10}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--ink-subtle)"
                    className="tabular-nums"
                  >
                    {pt.x}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {block.takeaway && (
          <div
            style={{
              backgroundColor: 'var(--bg-recessed)',
              color: 'var(--ink-body)',
            }}
            className="rounded-2xl px-4 py-3 text-sm leading-relaxed flex items-start gap-2.5"
          >
            <Sparkles
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--theme-primary)' }}
            />
            <span>{block.takeaway}</span>
          </div>
        )}
      </div>
    </LuminousStage>
  );
}
