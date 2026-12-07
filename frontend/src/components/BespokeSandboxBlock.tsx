import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import {
  evaluateSafeFormula,
  THEME_TOKEN_MAP,
  type BespokeSandboxBlockData,
  type ThemeWorld,
} from '../schema/dsl';
import { LuminousStage } from './primitives/LuminousStage';
import { TactileSlider } from './primitives/TactileSlider';

export function buildSandboxSrcDoc(
  sandboxHtml: string,
  initialParams: Record<string, number>,
  themeWorld: ThemeWorld,
  probeMode = false,
): string {
  const t = THEME_TOKEN_MAP[themeWorld] || THEME_TOKEN_MAP['sage-pine'];
  const safeParams = JSON.stringify(initialParams).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <style>
    :root {
      --bg-canvas: ${t.bgCanvas};
      --bg-surface-soft: ${t.bgSurfaceSoft};
      --bg-recessed: ${t.bgRecessed};
      --ink-primary: ${t.inkPrimary};
      --ink-body: ${t.inkBody};
      --ink-muted: ${t.inkMuted};
      --border-hairline: ${t.borderHairline};
      --theme-primary: ${t.themePrimary};
      --theme-secondary: ${t.themeSecondary};
      --theme-wash: ${t.themeWash};
      --theme-glow: ${t.themeGlow};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: transparent;
      color: var(--ink-primary);
      font-family: "Plus Jakarta Sans", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
      font-variant-numeric: tabular-nums;
      -webkit-font-smoothing: antialiased;
    }
    #cp-stage-root {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    [data-anchor-id] {
      cursor: pointer;
    }
  </style>
</head>
<body>
  <svg width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true">
    <defs>
      <filter id="cp-soft-glow" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="3.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <linearGradient id="cp-theme-grad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="var(--theme-primary)" stop-opacity="0.92" />
        <stop offset="100%" stop-color="var(--theme-secondary)" stop-opacity="0.72" />
      </linearGradient>
      <linearGradient id="cp-area-wash" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="var(--theme-primary)" stop-opacity="0.22" />
        <stop offset="100%" stop-color="var(--theme-primary)" stop-opacity="0.01" />
      </linearGradient>
    </defs>
  </svg>
  <div id="cp-stage-root">
    ${sandboxHtml}
  </div>
  <script>
    (function () {
      var currentParams = ${safeParams};
      var startTime = performance.now();
      var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var reportedError = false;

      function post(msg) {
        try { window.parent.postMessage(msg, '*'); } catch (e) {}
      }

      window.onerror = function (message) {
        if (!reportedError) {
          reportedError = true;
          post({ type: 'CP_SANDBOX_ERROR', message: String(message) });
        }
      };

      document.addEventListener('click', function (ev) {
        var el = ev.target && ev.target.closest ? ev.target.closest('[data-anchor-id]') : null;
        if (el) {
          var aid = el.getAttribute('data-anchor-id');
          if (aid) post({ type: 'CP_ANCHOR_CLICK', anchorId: aid });
        }
      });

      window.addEventListener('message', function (ev) {
        if (ev && ev.data && ev.data.type === 'CP_PARAMS' && ev.data.params) {
          currentParams = ev.data.params;
          if (typeof window.renderConceptStage === 'function') {
            try {
              window.renderConceptStage(currentParams, (performance.now() - startTime) / 1000);
            } catch (err) {
              post({ type: 'CP_SANDBOX_ERROR', message: err && err.message ? err.message : String(err) });
            }
          }
        }
      });

      function tick(now) {
        var elapsed = reducedMotion ? 0 : (now - startTime) / 1000;
        if (typeof window.renderConceptStage === 'function') {
          try {
            window.renderConceptStage(currentParams, elapsed);
          } catch (err) {
            if (!reportedError) {
              reportedError = true;
              post({ type: 'CP_SANDBOX_ERROR', message: err && err.message ? err.message : String(err) });
            }
            return;
          }
        }
        if (${probeMode ? 'true' : 'false'}) {
          var hasVisual = Boolean(document.querySelector('#cp-stage-root svg *, #cp-stage-root canvas'));
          post({ type: 'CP_PROBE_RESULT', ok: !reportedError && hasVisual, error: hasVisual ? null : 'Sandbox rendered empty stage.' });
          return;
        }
        if (!reducedMotion) {
          window.requestAnimationFrame(tick);
        }
      }

      window.requestAnimationFrame(tick);
    })();
  </script>
</body>
</html>`;
}

export function BespokeSandboxBlock({
  block,
  themeWorld,
  onSelectAnchor,
  onRequestRecompile,
}: {
  block: BespokeSandboxBlockData;
  themeWorld: ThemeWorld;
  onSelectAnchor?: (anchorId: string) => void;
  onRequestRecompile?: (blockId: string) => void;
}) {
  const initialVars = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of block.params) map[p.id] = p.defaultValue;
    return map;
  }, [block]);

  const [vars, setVars] = useState<Record<string, number>>(initialVars);
  const [sandboxError, setSandboxError] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    setVars(initialVars);
    setSandboxError(null);
  }, [initialVars]);

  // Build srcDoc only when block HTML or theme changes (slider drags update via 60fps postMessage!)
  const srcDoc = useMemo(
    () => buildSandboxSrcDoc(block.sandboxHtml, initialVars, themeWorld, false),
    [block.sandboxHtml, initialVars, themeWorld],
  );

  // Push updated slider params into isolated iframe at 60fps without reloading iframe
  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: 'CP_PARAMS', params: vars }, '*');
    }
  }, [vars]);

  // Listen for anchor clicks and runtime error reports from this iframe
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (!iframeRef.current || ev.source !== iframeRef.current.contentWindow) return;
      if (ev.data?.type === 'CP_ANCHOR_CLICK' && typeof ev.data.anchorId === 'string') {
        onSelectAnchor?.(ev.data.anchorId);
      } else if (ev.data?.type === 'CP_SANDBOX_ERROR' && typeof ev.data.message === 'string') {
        setSandboxError(ev.data.message);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onSelectAnchor]);

  const computedOutputs = useMemo(() => {
    return (block.outputs || []).map((out) => {
      let val = 0;
      try {
        val = evaluateSafeFormula(out.formula, vars);
      } catch {
        val = 0;
      }
      const digits = out.precision ?? 1;
      const formatted =
        Number.isInteger(val) && digits === 0 ? String(val) : val.toFixed(digits);
      return { ...out, formatted };
    });
  }, [block.outputs, vars]);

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
      onReset={() => setVars(initialVars)}
      onRequestRecompile={onRequestRecompile ? () => onRequestRecompile(block.id) : undefined}
    >
      <div className="space-y-6">
        {block.intuition && (
          <p
            style={{ color: 'var(--ink-body)' }}
            className="text-sm leading-[1.7] max-w-[68ch]"
          >
            {block.intuition}
          </p>
        )}

        {/* Fixed 840x460 Sandboxed Visual Chamber (Concentric 16px inner radius) */}
        <div
          data-interactive-zone="true"
          style={{
            backgroundColor: 'var(--bg-surface-soft)',
            borderColor: 'var(--border-hairline)',
          }}
          className="relative rounded-2xl border overflow-hidden"
        >
          <iframe
            ref={iframeRef}
            sandbox="allow-scripts"
            srcDoc={srcDoc}
            title={block.title}
            className="block w-full aspect-[840/460] border-0 bg-transparent"
          />

          {sandboxError && (
            <div
              style={{
                backgroundColor: 'var(--status-error-wash)',
                color: 'var(--status-error)',
                borderColor: 'var(--border-hairline)',
              }}
              className="px-4 py-2.5 border-t flex items-center gap-2 text-xs font-mono-code"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>沙盒运行提示：{sandboxError}</span>
            </div>
          )}
        </div>

        {/* Parameter Controls + Verified Numeric Readouts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-4">
            {block.params.map((p) => (
              <TactileSlider
                key={p.id}
                id={`sandbox-${block.id}-${p.id}`}
                label={p.label}
                value={vars[p.id] ?? p.defaultValue}
                min={p.min}
                max={p.max}
                step={p.step}
                unit={p.unit}
                description={p.description}
                onChange={(next) => setVars((prev) => ({ ...prev, [p.id]: next }))}
              />
            ))}
          </div>

          {computedOutputs.length > 0 && (
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  className="rounded-2xl border p-4 space-y-1"
                >
                  <div
                    style={{
                      color: out.highlight
                        ? 'var(--theme-primary)'
                        : 'var(--ink-muted)',
                    }}
                    className="text-xs font-medium"
                  >
                    {out.label}
                  </div>
                  <div
                    style={{
                      color: out.highlight
                        ? 'var(--theme-primary)'
                        : 'var(--ink-primary)',
                    }}
                    className="text-2xl font-mono-code font-medium tabular-nums tracking-tight"
                  >
                    {out.formatted}
                    {out.unit && (
                      <span className="text-sm ml-1 font-normal">{out.unit}</span>
                    )}
                  </div>
                  {out.interpretation && (
                    <div
                      style={{ color: 'var(--ink-muted)' }}
                      className="text-xs leading-relaxed pt-0.5"
                    >
                      {out.interpretation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Concise Takeaway Strip */}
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
