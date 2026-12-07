import {
  resolveDocTheme,
  THEME_TOKEN_MAP,
  type InteractiveExplainerDoc,
} from '../schema/dsl';
import { buildSandboxSrcDoc } from '../components/BespokeSandboxBlock';

/**
 * Exports any ConceptPlay 2.0 InteractiveExplainerDoc into a completely self-contained,
 * zero-dependency offline single-file HTML document inheriting the exact Warm Paper-Technical
 * OKLCH palette, bespoke 840x460 animated sandboxes, and source passages.
 */
export function exportStandaloneHtml(doc: InteractiveExplainerDoc): void {
  const theme = resolveDocTheme(doc);
  const t = THEME_TOKEN_MAP[theme];

  // Pre-build sandbox srcDocs so offline single-file HTML renders bespoke 840x460 stages natively
  const prebuiltSrcDocs: Record<string, string> = {};
  for (const b of doc.blocks) {
    if (b.type === 'bespoke_sandbox') {
      const init: Record<string, number> = {};
      for (const p of b.params) init[p.id] = p.defaultValue;
      prebuiltSrcDocs[b.id] = buildSandboxSrcDoc(b.sandboxHtml, init, theme, false);
    }
  }

  const safeJson = JSON.stringify(doc).replace(/</g, '\\u003c');
  const safeSrcDocs = JSON.stringify(prebuiltSrcDocs).replace(/</g, '\\u003c');

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(doc.title)} · ConceptPlay 2.0</title>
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
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      overflow-x: clip;
      font-family: "Plus Jakarta Sans", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
      background: var(--bg-canvas);
      color: var(--ink-primary);
      line-height: 1.7;
    }
    .wrap { max-width: 920px; margin: 0 auto; padding: 40px 20px 72px; }
    .hero { max-width: 66ch; margin: 0 auto 36px; }
    .pill { display: inline-block; background: var(--theme-wash); color: var(--theme-primary); padding: 3px 12px; border-radius: 999px; font-size: 12px; font-weight: 500; margin-bottom: 12px; }
    h1 { font-family: Georgia, "Noto Serif SC", serif; font-size: 30px; font-weight: 500; line-height: 1.22; letter-spacing: -0.02em; margin-bottom: 10px; }
    .sub { color: var(--ink-body); font-size: 16px; margin-bottom: 16px; }
    details.tldr { background: var(--bg-surface-soft); border: 1px solid var(--border-hairline); border-radius: 16px; padding: 12px 16px; font-size: 14px; }
    details.tldr summary { cursor: pointer; font-weight: 500; color: var(--theme-primary); }
    details.tldr ul { margin-top: 10px; padding-left: 18px; color: var(--ink-body); }
    .stage { background: rgba(255,253,249,0.88); border: 1px solid var(--border-hairline); border-radius: 24px; padding: 24px; margin-bottom: 28px; box-shadow: 0 12px 28px -8px rgba(32,26,18,0.06); }
    .stage h2 { font-family: Georgia, "Noto Serif SC", serif; font-size: 21px; font-weight: 500; margin-bottom: 4px; }
    .stage .desc { font-size: 13px; color: var(--ink-muted); margin-bottom: 16px; }
    .sandbox-frame { width: 100%; aspect-ratio: 840 / 460; border: 1px solid var(--border-hairline); border-radius: 16px; background: var(--bg-surface-soft); display: block; margin-bottom: 16px; }
    .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    .slider-row { margin-bottom: 12px; background: var(--bg-surface-soft); padding: 10px 14px; border-radius: 12px; border: 1px solid var(--border-hairline); }
    .slider-head { display: flex; justify-content: space-between; font-size: 13px; font-weight: 500; margin-bottom: 6px; font-variant-numeric: tabular-nums; }
    input[type=range] { width: 100%; accent-color: var(--theme-primary); }
    .kpi { background: var(--theme-wash); border: 1px solid var(--border-hairline); border-radius: 14px; padding: 12px 14px; }
    .kpi .k-label { font-size: 12px; color: var(--theme-primary); }
    .kpi .k-val { font-size: 22px; font-weight: 500; font-family: monospace; font-variant-numeric: tabular-nums; }
    .step-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    .step-btn { border: 1px solid var(--border-hairline); background: var(--bg-recessed); color: var(--ink-body); padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 500; cursor: pointer; }
    .step-btn.active { background: var(--theme-primary); color: var(--bg-canvas); border-color: var(--theme-primary); }
    .step-box { background: var(--bg-surface-soft); border: 1px solid var(--border-hairline); border-radius: 14px; padding: 16px; font-size: 14px; color: var(--ink-body); }
    .choice { display: block; width: 100%; text-align: left; border: 1px solid var(--border-hairline); background: var(--bg-surface-soft); padding: 10px 14px; border-radius: 12px; margin-top: 8px; cursor: pointer; font-size: 13px; }
    .choice.ok { border-color: #4e9460; background: rgba(78,148,96,0.12); font-weight: 500; }
    .choice.bad { border-color: #b84a3e; background: rgba(184,74,62,0.11); }
    .passage { background: var(--bg-surface-soft); border: 1px solid var(--border-hairline); border-radius: 14px; padding: 14px; margin-top: 10px; font-size: 13px; color: var(--ink-body); }
    footer { text-align: center; font-size: 12px; color: var(--ink-muted); margin-top: 32px; }
  </style>
</head>
<body>
  <div class="wrap" id="app"></div>
  <script>
    const DOC = ${safeJson};
    const SRCDOCS = ${safeSrcDocs};
    const FUNCS = {
      min: Math.min, max: Math.max, abs: Math.abs,
      sqrt: x => Math.sqrt(Math.max(0, x)),
      log: x => Math.log(Math.max(1e-9, x)),
      ln: x => Math.log(Math.max(1e-9, x)),
      exp: x => Math.exp(Math.min(20, x)),
      sin: Math.sin, cos: Math.cos, floor: Math.floor, ceil: Math.ceil,
      pow: Math.pow,
      clamp: (x, lo, hi) => Math.min(hi, Math.max(lo, x)),
      round: (x, d = 0) => { const f = Math.pow(10, d); return Math.round(x * f) / f; },
      ifelse: (c, a, b) => (c > 0 ? a : b)
    };
    function evalFormula(expr, vars) {
      const jsExpr = expr.replace(/\\bMath\\./g, '').replace(/\\^/g, '**');
      const keys = [...Object.keys(FUNCS), ...Object.keys(vars)];
      const vals = [...Object.values(FUNCS), ...Object.values(vars)];
      return Function(...keys, 'return (' + jsExpr + ');')(...vals);
    }

    const root = document.getElementById('app');
    let heroHtml = '<div class="hero"><span class="pill">' + DOC.category + ' · 约 ' + DOC.readingMinutes + ' 分钟精读</span>';
    heroHtml += '<h1>' + DOC.title + '</h1><div class="sub">' + DOC.subtitle + '</div>';
    heroHtml += '<details class="tldr"><summary>展开 ' + DOC.tldr.length + ' 条核心导读</summary><ul>' + DOC.tldr.map(t => '<li>' + t + '</li>').join('') + '</ul></details></div>';
    root.innerHTML = heroHtml;

    DOC.blocks.forEach((b, bIdx) => {
      const sec = document.createElement('section');
      sec.className = 'stage';
      sec.innerHTML = '<h2>' + b.title + '</h2><div class="desc">' + (b.subtitle || '') + '</div>';

      if (b.type === 'bespoke_sandbox' || b.type === 'simulator') {
        const state = {};
        b.params.forEach(p => state[p.id] = p.defaultValue);
        let iframeEl = null;
        if (b.type === 'bespoke_sandbox' && SRCDOCS[b.id]) {
          iframeEl = document.createElement('iframe');
          iframeEl.className = 'sandbox-frame';
          iframeEl.setAttribute('sandbox', 'allow-scripts');
          iframeEl.srcdoc = SRCDOCS[b.id];
          sec.appendChild(iframeEl);
        }
        const grid = document.createElement('div'); grid.className = 'grid2';
        const left = document.createElement('div');
        const right = document.createElement('div'); right.style.cssText = 'display:grid;gap:10px;align-content:start;';
        function renderOutputs() {
          if (!b.outputs || !b.outputs.length) return;
          right.innerHTML = b.outputs.map(o => {
            const v = evalFormula(o.formula, state);
            const txt = Number(v).toFixed(o.precision ?? 1);
            return '<div class="kpi"><div class="k-label">' + o.label + '</div><div class="k-val">' + txt + ' ' + (o.unit || '') + '</div><div style="font-size:12px;color:var(--ink-muted);margin-top:4px">' + (o.interpretation || '') + '</div></div>';
          }).join('');
        }
        b.params.forEach(p => {
          const row = document.createElement('div'); row.className = 'slider-row';
          row.innerHTML = '<div class="slider-head"><span>' + p.label + '</span><span id="v-' + bIdx + '-' + p.id + '">' + p.defaultValue + (p.unit || '') + '</span></div>';
          const inp = document.createElement('input');
          inp.type = 'range'; inp.min = p.min; inp.max = p.max; inp.step = p.step; inp.value = p.defaultValue;
          inp.oninput = (e) => {
            state[p.id] = Number(e.target.value);
            row.querySelector('#v-' + bIdx + '-' + p.id).textContent = state[p.id] + (p.unit || '');
            renderOutputs();
            if (iframeEl && iframeEl.contentWindow) iframeEl.contentWindow.postMessage({ type: 'CP_PARAMS', params: state }, '*');
          };
          row.appendChild(inp); left.appendChild(row);
        });
        renderOutputs();
        grid.appendChild(left);
        if (b.outputs && b.outputs.length) grid.appendChild(right);
        sec.appendChild(grid);
      } else if (b.type === 'step_flow') {
        let active = 0;
        const tabs = document.createElement('div'); tabs.className = 'step-tabs';
        const box = document.createElement('div'); box.className = 'step-box';
        function renderStep() {
          tabs.innerHTML = '';
          b.steps.forEach((s, idx) => {
            const btn = document.createElement('button');
            btn.className = 'step-btn' + (idx === active ? ' active' : '');
            btn.textContent = (s.badge || ('Step ' + (idx + 1))) + ' ' + s.title;
            btn.onclick = () => { active = idx; renderStep(); };
            tabs.appendChild(btn);
          });
          const cur = b.steps[active];
          box.innerHTML = '<strong>' + cur.title + '</strong><p style="margin-top:6px">' + cur.detail + '</p>';
        }
        renderStep(); sec.appendChild(tabs); sec.appendChild(box);
      } else if (b.type === 'compare_matrix') {
        let tbl = '<table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="border-bottom:1px solid var(--border-hairline)"><th style="padding:8px;text-align:left">方案</th>' + b.dimensions.map(d => '<th style="padding:8px;text-align:left">' + d.label + '</th>').join('') + '</tr></thead><tbody>';
        b.options.forEach(o => {
          tbl += '<tr style="border-bottom:1px solid var(--border-hairline)"><td style="padding:8px;font-weight:500">' + o.name + '</td>' + b.dimensions.map(d => '<td style="padding:8px">' + (!b.factualOnly && o.scores ? '<strong>' + o.scores[d.key] + '/5</strong> · ' : '') + (o.notes[d.key] || '') + '</td>').join('') + '</tr>';
        });
        tbl += '</tbody></table>';
        const wrap = document.createElement('div'); wrap.innerHTML = tbl; sec.appendChild(wrap);
      } else if (b.type === 'deep_dive_cards') {
        const g = document.createElement('div'); g.className = 'grid2';
        b.cards.forEach(c => {
          const item = document.createElement('div');
          item.className = 'passage';
          item.innerHTML = '<div style="font-size:11px;color:var(--theme-primary);font-weight:500">' + c.tag + '</div><div style="font-weight:500;margin:4px 0">' + c.title + '</div><p>' + c.deepExplanation + '</p>';
          g.appendChild(item);
        });
        sec.appendChild(g);
      } else if (b.type === 'quiz') {
        b.questions.forEach((q, qIdx) => {
          const qDiv = document.createElement('div'); qDiv.style.marginBottom = '14px';
          qDiv.innerHTML = '<div style="font-weight:500;font-size:14px">' + (qIdx + 1) + '. ' + q.question + '</div>';
          const exp = document.createElement('div');
          exp.style.cssText = 'display:none;margin-top:8px;padding:10px 12px;background:var(--theme-wash);border-radius:10px;font-size:12px;';
          q.choices.forEach((c, cIdx) => {
            const btn = document.createElement('button'); btn.className = 'choice'; btn.textContent = c;
            btn.onclick = () => {
              Array.from(qDiv.querySelectorAll('.choice')).forEach((el, i) => {
                el.className = 'choice' + (i === q.correctIndex ? ' ok' : (i === cIdx ? ' bad' : ''));
              });
              exp.style.display = 'block'; exp.textContent = '解析：' + q.explanation;
            };
            qDiv.appendChild(btn);
          });
          qDiv.appendChild(exp); sec.appendChild(qDiv);
        });
      }
      root.appendChild(sec);
    });

    if (DOC.sourcePassages && DOC.sourcePassages.length) {
      const srcSec = document.createElement('section');
      srcSec.className = 'stage';
      srcSec.innerHTML = '<h2>原文溯源段落</h2><div class="desc">' + (DOC.sourceSummary || '') + '</div>' + DOC.sourcePassages.map(p => '<div class="passage"><strong>' + p.label + '</strong><p style="margin-top:4px">' + p.excerpt + '</p></div>').join('');
      root.appendChild(srcSec);
    }

    const ft = document.createElement('footer');
    ft.textContent = 'Exported from ConceptPlay 2.0 · Offline Self-Contained Interactive Explainer';
    root.appendChild(ft);
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.id || 'conceptplay-explainer'}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
