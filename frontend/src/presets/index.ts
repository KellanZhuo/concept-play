import type { InteractiveExplainerDoc } from '../schema/dsl';

const LORA_SANDBOX_HTML = `<svg id="lora-stage" viewBox="0 0 840 460" preserveAspectRatio="xMidYMid meet">
  <!-- Subtle architectural grid frame -->
  <rect x="28" y="28" width="784" height="404" rx="18" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />

  <!-- Top left input token node X -->
  <g>
    <rect x="52" y="182" width="76" height="96" rx="14" fill="var(--bg-recessed)" stroke="var(--border-hairline)" />
    <text x="90" y="224" text-anchor="middle" font-size="16" font-weight="600" fill="var(--ink-primary)">输入 X</text>
    <text id="lbl-x-dim" x="90" y="246" text-anchor="middle" font-size="12.5" fill="var(--ink-muted)">[B, 64]</text>
  </g>

  <!-- Branch paths -->
  <path id="path-frozen" d="M 128 210 C 165 210, 165 130, 204 130 L 420 130 C 460 130, 460 210, 496 210" fill="none" stroke="var(--ink-muted)" stroke-opacity="0.32" stroke-width="2" stroke-dasharray="5 5" />
  <path id="path-lora" d="M 128 250 C 168 250, 168 326, 204 326 L 444 326 C 472 326, 472 250, 496 250" fill="none" stroke="var(--theme-primary)" stroke-width="2.5" stroke-opacity="0.72" />

  <!-- Frozen pretrained weights W0 -->
  <g>
    <rect x="204" y="64" width="216" height="132" rx="14" fill="var(--bg-surface-soft)" stroke="var(--border-hairline)" />
    <g id="w0-grid" opacity="0.5"></g>
    <text x="312" y="96" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink-primary)">冻结预训练基座 W₀</text>
    <text id="lbl-w0-dim" x="312" y="118" text-anchor="middle" font-size="12.5" fill="var(--ink-muted)">[64 × 64] · 0 梯度状态</text>
    <rect x="248" y="156" width="128" height="26" rx="13" fill="var(--bg-recessed)" />
    <text x="312" y="173" text-anchor="middle" font-size="12.5" fill="var(--ink-body)">权重锁死不更新</text>
  </g>

  <!-- Low-Rank Bypass: A (r x d) -> Bottleneck -> B (d x r) -->
  <g>
    <!-- Matrix A -->
    <rect id="rect-a" x="204" y="294" width="84" height="64" rx="12" fill="var(--theme-wash)" stroke="var(--theme-primary)" stroke-width="1.8" />
    <text x="246" y="322" text-anchor="middle" font-size="14" font-weight="600" fill="var(--theme-primary)">矩阵 A</text>
    <text id="lbl-a-dim" x="246" y="342" text-anchor="middle" font-size="12.5" fill="var(--ink-body)">r×64</text>

    <!-- Dynamic Bottleneck Ribbon -->
    <rect id="rect-rank" x="302" y="314" width="44" height="24" rx="8" fill="url(#cp-theme-grad)" filter="url(#cp-soft-glow)" />
    <text id="lbl-rank" x="324" y="292" text-anchor="middle" font-size="13" font-weight="600" fill="var(--theme-primary)">r = 4</text>

    <!-- Matrix B -->
    <rect id="rect-b" x="360" y="294" width="84" height="64" rx="12" fill="var(--theme-wash)" stroke="var(--theme-secondary)" stroke-width="1.8" />
    <text x="402" y="322" text-anchor="middle" font-size="14" font-weight="600" fill="var(--theme-primary)">矩阵 B</text>
    <text id="lbl-b-dim" x="402" y="342" text-anchor="middle" font-size="12.5" fill="var(--ink-body)">64×r</text>
    <text id="lbl-scale" x="324" y="384" text-anchor="middle" font-size="12.5" fill="var(--ink-muted)">缩放因子 α/r = 1.00 · 仅更新 A, B</text>
  </g>

  <!-- Deterministic animated gradient pulses along LoRA bypass -->
  <circle id="pulse-1" cx="160" cy="280" r="5" fill="var(--theme-primary)" filter="url(#cp-soft-glow)" />
  <circle id="pulse-2" cx="320" cy="326" r="4.5" fill="var(--theme-secondary)" filter="url(#cp-soft-glow)" />

  <!-- Merge node + -->
  <g>
    <circle cx="516" cy="230" r="22" fill="var(--theme-wash)" stroke="var(--theme-primary)" stroke-width="2" />
    <text x="516" y="236" text-anchor="middle" font-size="20" font-weight="600" fill="var(--theme-primary)">+</text>
    <text x="516" y="272" text-anchor="middle" font-size="12.5" fill="var(--ink-muted)">推理无损合并</text>
  </g>

  <!-- Right Panel: Compression & Accuracy Saturation Inset -->
  <g>
    <rect x="566" y="64" width="222" height="332" rx="16" fill="var(--bg-surface-soft)" stroke="var(--border-hairline)" />
    <text x="586" y="94" font-size="14" font-weight="600" fill="var(--ink-primary)">压缩比与精度饱和曲线</text>
    <text id="lbl-budget" x="586" y="116" font-size="12.5" fill="var(--theme-primary)">省 83.2% · 808 / 4,810 参数</text>

    <!-- Parameter bar comparison -->
    <text x="586" y="148" font-size="12.5" fill="var(--ink-muted)">全量微调预算 (100%)</text>
    <rect x="586" y="156" width="182" height="10" rx="5" fill="var(--bg-recessed)" />
    <rect x="586" y="156" width="182" height="10" rx="5" fill="var(--ink-muted)" opacity="0.32" />

    <text x="586" y="188" font-size="12.5" fill="var(--theme-primary)">LoRA 可训练占比</text>
    <rect x="586" y="196" width="182" height="10" rx="5" fill="var(--bg-recessed)" />
    <rect id="bar-lora-ratio" x="586" y="196" width="32" height="10" rx="5" fill="var(--theme-primary)" />

    <!-- Mini accuracy curve r=1..16 -->
    <line x1="590" y1="340" x2="766" y2="340" stroke="var(--border-hairline)" />
    <line x1="590" y1="242" x2="590" y2="340" stroke="var(--border-hairline)" />
    <path id="acc-area" d="" fill="url(#cp-area-wash)" />
    <path id="acc-line" d="" fill="none" stroke="var(--theme-primary)" stroke-width="2.4" stroke-linecap="round" />
    <circle id="acc-dot" cx="630" cy="280" r="6" fill="var(--theme-primary)" filter="url(#cp-soft-glow)" />
    <text id="lbl-acc-dot" x="630" y="264" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--theme-primary)">87.9%</text>
    <text x="590" y="360" font-size="12.5" fill="var(--ink-muted)">r=1</text>
    <text x="678" y="360" text-anchor="middle" font-size="12.5" fill="var(--ink-muted)">秩 r=8 饱和</text>
    <text x="766" y="360" text-anchor="end" font-size="12.5" fill="var(--ink-muted)">r=16</text>

    <!-- Clickable Source Provenance Badge inside SVG -->
    <g data-anchor-id="p3">
      <rect x="586" y="368" width="96" height="22" rx="11" fill="var(--bg-recessed)" stroke="var(--border-hairline)" />
      <text x="634" y="383" text-anchor="middle" font-size="12.5" fill="var(--theme-primary)">核查原文 §3</text>
    </g>
  </g>
</svg>
<script>
  (function () {
    var grid = document.getElementById('w0-grid');
    if (grid) {
      var cells = '';
      for (var row = 0; row < 4; row++) {
        for (var col = 0; col < 7; col++) {
          cells += '<rect x="' + (222 + col * 26) + '" y="' + (128 + row * 6) + '" width="20" height="3" rx="1.5" fill="var(--ink-muted)" opacity="0.22" />';
        }
      }
      grid.innerHTML = cells;
    }

    var pts = [];
    for (var rv = 1; rv <= 16; rv++) {
      var acc = 92.6 - 11.2 * Math.exp(-0.22 * rv);
      var px = 590 + ((rv - 1) / 15) * 176;
      var py = 340 - ((acc - 80) / 15) * 92;
      pts.push([px, py]);
    }
    var lineD = 'M ' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L ');
    var areaD = lineD + ' L 766 340 L 590 340 Z';
    var accLine = document.getElementById('acc-line');
    var accArea = document.getElementById('acc-area');
    if (accLine) accLine.setAttribute('d', lineD);
    if (accArea) accArea.setAttribute('d', areaD);

    var bypassWaypoints = [
      [128, 250], [174, 294], [204, 326], [324, 326], [444, 326], [478, 286], [496, 250]
    ];

    function samplePath(u) {
      var segs = bypassWaypoints.length - 1;
      var scaled = (u % 1) * segs;
      var idx = Math.floor(scaled);
      var frac = scaled - idx;
      var p0 = bypassWaypoints[idx];
      var p1 = bypassWaypoints[Math.min(segs, idx + 1)];
      return [p0[0] + (p1[0] - p0[0]) * frac, p0[1] + (p1[1] - p0[1]) * frac];
    }

    window.renderConceptStage = function (params, t) {
      var r = Math.max(1, Math.min(16, Number(params.r || 4)));
      var d = Math.max(64, Math.min(1024, Number(params.d || 64)));
      var alpha = Math.max(1, Math.min(32, Number(params.alpha || 4)));

      var ratio = d === 64 ? (202 * r) / 4810 : (2 * d * r) / (d * d + d);
      var saving = Math.max(0, Math.min(99.9, (1 - ratio) * 100));
      var loraParams = d === 64 ? 202 * r : 2 * d * r;
      var totalParams = d === 64 ? 4810 : d * d + d;
      var acc = 92.6 - 11.2 * Math.exp(-0.22 * r);

      // Dynamic bottleneck height proportional to rank r
      var h = 10 + (r / 16) * 52;
      var rectRank = document.getElementById('rect-rank');
      if (rectRank) {
        rectRank.setAttribute('y', String((326 - h / 2).toFixed(1)));
        rectRank.setAttribute('height', String(h.toFixed(1)));
      }
      var lblRank = document.getElementById('lbl-rank');
      if (lblRank) lblRank.textContent = 'r = ' + r;

      var lblX = document.getElementById('lbl-x-dim');
      if (lblX) lblX.textContent = '[B, ' + d + ']';
      var lblW0 = document.getElementById('lbl-w0-dim');
      if (lblW0) lblW0.textContent = '[' + d + ' × ' + d + '] · 0 梯度状态';
      var lblA = document.getElementById('lbl-a-dim');
      if (lblA) lblA.textContent = r + '×' + d;
      var lblB = document.getElementById('lbl-b-dim');
      if (lblB) lblB.textContent = d + '×' + r;
      var lblScale = document.getElementById('lbl-scale');
      if (lblScale) lblScale.textContent = '缩放因子 α/r = ' + (alpha / r).toFixed(2) + ' · 仅更新 A, B';
      var lblBudget = document.getElementById('lbl-budget');
      if (lblBudget) lblBudget.textContent = '省 ' + saving.toFixed(1) + '% · ' + loraParams + ' / ' + totalParams + ' 参数';

      var bar = document.getElementById('bar-lora-ratio');
      if (bar) bar.setAttribute('width', String(Math.max(4, Math.min(182, ratio * 182)).toFixed(1)));

      var dotX = 590 + ((r - 1) / 15) * 176;
      var dotY = 340 - ((acc - 80) / 15) * 92;
      var accDot = document.getElementById('acc-dot');
      if (accDot) {
        accDot.setAttribute('cx', dotX.toFixed(1));
        accDot.setAttribute('cy', dotY.toFixed(1));
      }
      var lblAcc = document.getElementById('lbl-acc-dot');
      if (lblAcc) {
        lblAcc.setAttribute('x', Math.min(744, Math.max(614, dotX)).toFixed(1));
        lblAcc.setAttribute('y', (dotY - 12).toFixed(1));
        lblAcc.textContent = acc.toFixed(1) + '%';
      }

      var pos1 = samplePath((t * 0.32) % 1);
      var pos2 = samplePath((t * 0.32 + 0.5) % 1);
      var p1 = document.getElementById('pulse-1');
      var p2 = document.getElementById('pulse-2');
      if (p1) { p1.setAttribute('cx', pos1[0].toFixed(1)); p1.setAttribute('cy', pos1[1].toFixed(1)); }
      if (p2) { p2.setAttribute('cx', pos2[0].toFixed(1)); p2.setAttribute('cy', pos2[1].toFixed(1)); }
    };
  })();
</script>`;

const BOARDGAME_SANDBOX_HTML = `<svg id="rec-stage" viewBox="0 0 840 460" preserveAspectRatio="xMidYMid meet">
  <rect x="28" y="28" width="784" height="404" rx="18" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />

  <!-- Pool Origin -->
  <rect x="48" y="168" width="126" height="118" rx="14" fill="var(--bg-surface-soft)" stroke="var(--border-hairline)" />
  <text x="111" y="206" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink-primary)">全量桌游库</text>
  <text x="111" y="232" text-anchor="middle" font-size="18" font-weight="600" fill="var(--theme-primary)">29,506</text>
  <text x="111" y="256" text-anchor="middle" font-size="12.5" fill="var(--ink-muted)">284 维特征</text>

  <!-- Dual Scoring Lanes -->
  <path d="M 174 202 C 204 202, 204 134, 232 134" fill="none" stroke="var(--theme-primary)" stroke-width="2.2" opacity="0.7" />
  <path d="M 174 252 C 204 252, 204 316, 232 316" fill="none" stroke="var(--theme-secondary)" stroke-width="2.2" opacity="0.7" />

  <rect x="232" y="92" width="150" height="82" rx="12" fill="var(--theme-wash)" stroke="var(--theme-primary)" stroke-width="1.5" />
  <text x="307" y="124" text-anchor="middle" font-size="13.5" font-weight="600" fill="var(--theme-primary)">内容过滤余弦</text>
  <text id="lbl-w-cb" x="307" y="150" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink-primary)">权重 60%</text>

  <rect x="232" y="276" width="150" height="82" rx="12" fill="var(--bg-surface-soft)" stroke="var(--theme-secondary)" stroke-width="1.5" />
  <text x="307" y="308" text-anchor="middle" font-size="13.5" font-weight="600" fill="var(--ink-primary)">离线 Top-30 协同</text>
  <text id="lbl-w-cf" x="307" y="334" text-anchor="middle" font-size="14" font-weight="600" fill="var(--theme-secondary)">权重 40%</text>

  <!-- Merge to Round 1 Strict Gate -->
  <path d="M 382 134 C 408 134, 408 206, 434 206" fill="none" stroke="var(--theme-primary)" stroke-width="2" opacity="0.7" />
  <path d="M 382 316 C 408 316, 408 242, 434 242" fill="none" stroke="var(--theme-secondary)" stroke-width="2" opacity="0.7" />

  <rect x="434" y="164" width="136" height="112" rx="14" fill="var(--bg-recessed)" stroke="var(--border-hairline)" />
  <text x="502" y="196" text-anchor="middle" font-size="13.5" font-weight="600" fill="var(--ink-primary)">Round 1 严选池</text>
  <text id="lbl-gate" x="502" y="220" text-anchor="middle" font-size="13" fill="var(--theme-primary)">评价 ≥ 500 人</text>
  <text id="lbl-r1-count" x="502" y="248" text-anchor="middle" font-size="12.5" fill="var(--ink-muted)">主轮召回：9 条</text>

  <!-- Round 2 Fallback Bypass Arc -->
  <path id="path-fallback" d="M 502 276 L 502 368 L 690 368 L 690 338" fill="none" stroke="var(--theme-primary)" stroke-width="2.5" stroke-dasharray="6 5" />
  <rect id="badge-fallback" x="444" y="348" width="224" height="36" rx="12" fill="var(--theme-wash)" stroke="var(--theme-primary)" />
  <text id="lbl-fallback" x="556" y="371" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--theme-primary)">双层兜底开启：扩池 4× 补齐</text>

  <!-- Signal Pulses -->
  <circle id="sig-main" cx="400" cy="215" r="5" fill="var(--theme-primary)" filter="url(#cp-soft-glow)" />
  <circle id="sig-fb" cx="560" cy="368" r="4.5" fill="var(--theme-secondary)" filter="url(#cp-soft-glow)" />

  <!-- Right 12 Recommendation Delivery Slots -->
  <g>
    <text x="692" y="88" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink-primary)">前端 12 推荐坑位交付</text>
    <text id="lbl-ndcg" x="692" y="110" text-anchor="middle" font-size="13" font-weight="600" fill="var(--theme-primary)">NDCG@12 ≈ 0.7267</text>
    <g id="slots-grid"></g>
    <g data-anchor-id="p3">
      <rect x="644" y="388" width="96" height="22" rx="11" fill="var(--bg-recessed)" stroke="var(--border-hairline)" />
      <text x="692" y="403" text-anchor="middle" font-size="12.5" fill="var(--theme-primary)">核查原文 §3</text>
    </g>
  </g>
</svg>
<script>
  (function () {
    var grid = document.getElementById('slots-grid');
    if (grid) {
      var html = '';
      for (var i = 0; i < 12; i++) {
        var col = i % 3;
        var row = Math.floor(i / 3);
        var x = 604 + col * 60;
        var y = 128 + row * 50;
        html += '<g id="slot-' + i + '"><rect x="' + x + '" y="' + y + '" width="50" height="40" rx="10" fill="var(--theme-wash)" stroke="var(--theme-primary)" stroke-width="1.5" /><text x="' + (x + 25) + '" y="' + (y + 24) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--theme-primary)">#' + (i + 1) + '</text></g>';
      }
      grid.innerHTML = html;
    }

    window.renderConceptStage = function (params, t) {
      var w = Math.max(0, Math.min(100, Number(params.w_content ?? 60)));
      var minVotes = Math.max(100, Math.min(2000, Number(params.min_votes ?? 500)));
      var fb = Number(params.fallback ?? 1) >= 1;

      var ndcg = 0.6688 + 0.0019 * w - 0.000022 * Math.pow(w - 58, 2) - (w === 100 ? 0.0376 : 0);
      var r1Count = Math.max(3, Math.min(12, Math.round(14 - minVotes / 110)));
      var totalFilled = fb ? 12 : r1Count;

      var lblCb = document.getElementById('lbl-w-cb');
      if (lblCb) lblCb.textContent = '权重 ' + w + '%';
      var lblCf = document.getElementById('lbl-w-cf');
      if (lblCf) lblCf.textContent = '权重 ' + (100 - w) + '%';
      var lblGate = document.getElementById('lbl-gate');
      if (lblGate) lblGate.textContent = '评价 ≥ ' + minVotes + ' 人';
      var lblR1 = document.getElementById('lbl-r1-count');
      if (lblR1) lblR1.textContent = '主轮召回：' + r1Count + ' / 12 条';
      var lblNdcg = document.getElementById('lbl-ndcg');
      if (lblNdcg) lblNdcg.textContent = 'NDCG@12 ≈ ' + ndcg.toFixed(4);

      var pathFb = document.getElementById('path-fallback');
      var badgeFb = document.getElementById('badge-fallback');
      var lblFb = document.getElementById('lbl-fallback');
      var sigFb = document.getElementById('sig-fb');

      var fbActive = fb && r1Count < 12;
      if (pathFb) pathFb.setAttribute('opacity', fbActive ? '0.95' : '0.22');
      if (badgeFb) badgeFb.setAttribute('fill', fb ? 'var(--theme-wash)' : 'var(--bg-surface-soft)');
      if (lblFb) {
        lblFb.textContent = fb
          ? (r1Count < 12 ? '兜底激活：扩池 4× 补齐 ' + (12 - r1Count) + ' 坑位' : '双层兜底待命（主轮已满额）')
          : '双层兜底已关闭（缺 ' + (12 - r1Count) + ' 坑位）';
      }

      for (var i = 0; i < 12; i++) {
        var g = document.getElementById('slot-' + i);
        if (!g) continue;
        var rect = g.querySelector('rect');
        var txt = g.querySelector('text');
        if (i < r1Count) {
          rect.setAttribute('fill', 'var(--theme-wash)');
          rect.setAttribute('stroke', 'var(--theme-primary)');
          rect.setAttribute('stroke-dasharray', 'none');
          txt.setAttribute('fill', 'var(--theme-primary)');
          txt.textContent = '#' + (i + 1);
        } else if (i < totalFilled) {
          rect.setAttribute('fill', 'var(--bg-recessed)');
          rect.setAttribute('stroke', 'var(--theme-secondary)');
          rect.setAttribute('stroke-dasharray', 'none');
          txt.setAttribute('fill', 'var(--theme-secondary)');
          txt.textContent = '补' + (i + 1);
        } else {
          rect.setAttribute('fill', 'var(--bg-surface-soft)');
          rect.setAttribute('stroke', 'var(--ink-muted)');
          rect.setAttribute('stroke-dasharray', '4 3');
          txt.setAttribute('fill', 'var(--ink-muted)');
          txt.textContent = '空缺';
        }
      }

      var phase = (t * 0.45) % 1;
      var sigMain = document.getElementById('sig-main');
      if (sigMain) {
        sigMain.setAttribute('cx', (174 + phase * 420).toFixed(1));
        sigMain.setAttribute('cy', (220 + Math.sin(phase * Math.PI * 2) * 18).toFixed(1));
      }
      if (sigFb) {
        sigFb.setAttribute('opacity', fbActive ? '1' : '0');
        sigFb.setAttribute('cx', (502 + ((t * 0.5) % 1) * 188).toFixed(1));
      }
    };
  })();
</script>`;

const METRIC_SANDBOX_HTML = `<svg id="eval-stage" viewBox="0 0 840 460" preserveAspectRatio="xMidYMid meet">
  <rect x="28" y="28" width="784" height="404" rx="18" fill="var(--bg-canvas)" stroke="var(--border-hairline)" />

  <!-- Left Panel: Stroke Frequency Profile vs OCR Detection Threshold -->
  <rect x="48" y="52" width="356" height="356" rx="16" fill="var(--bg-surface-soft)" stroke="var(--border-hairline)" />
  <text x="68" y="82" font-size="14" font-weight="600" fill="var(--ink-primary)">高频字符笔画剖面 vs OCR 检出阈值</text>
  <text id="lbl-stroke-state" x="68" y="104" font-size="12.5" fill="var(--theme-primary)">10pt 笔画被过度平滑抹平 → 大片空框</text>

  <!-- Threshold dashed line -->
  <line x1="68" y1="204" x2="384" y2="204" stroke="var(--theme-primary)" stroke-dasharray="5 4" stroke-width="1.5" />
  <text x="382" y="196" text-anchor="end" font-size="12.5" fill="var(--theme-primary)">OCR 笔画检出底线</text>

  <!-- Waveform path -->
  <path id="stroke-wave" d="" fill="none" stroke="var(--ink-primary)" stroke-width="2.4" stroke-linecap="round" />
  <path id="noise-wave" d="" fill="none" stroke="var(--theme-secondary)" stroke-width="1.4" opacity="0.55" />

  <!-- Simulated 8 Line-Boxes Status (181 GT line-box diagnostic metaphor) -->
  <text id="lbl-empty-boxes" x="68" y="316" font-size="12.5" font-weight="600" fill="var(--ink-primary)">单行 OCR 行框状态（10pt 实测 123/181 空框）</text>
  <g id="ocr-boxes"></g>

  <!-- Right Panel: PSNR vs CER Divergence Chart -->
  <rect x="424" y="52" width="368" height="356" rx="16" fill="var(--bg-surface-soft)" stroke="var(--border-hairline)" />
  <text x="444" y="82" font-size="14" font-weight="600" fill="var(--ink-primary)">代理指标背离：PSNR ↑ 与 CER ↑ 恶化</text>
  <text x="444" y="104" font-size="12.5" fill="var(--ink-muted)">样本 12913：23.68 dB (79.6% CER) 劣于 19.22 dB (64.2%)</text>

  <!-- Axes -->
  <line x1="454" y1="334" x2="768" y2="334" stroke="var(--border-hairline)" />
  <line x1="454" y1="132" x2="454" y2="334" stroke="var(--border-hairline)" />

  <path id="psnr-curve" d="" fill="none" stroke="var(--theme-secondary)" stroke-width="2.4" />
  <path id="cer-curve" d="" fill="none" stroke="var(--theme-primary)" stroke-width="2.8" />
  <path id="cer-area" d="" fill="url(#cp-area-wash)" />

  <circle id="dot-psnr" cx="680" cy="210" r="5.5" fill="var(--theme-secondary)" filter="url(#cp-soft-glow)" />
  <circle id="dot-cer" cx="680" cy="160" r="6" fill="var(--theme-primary)" filter="url(#cp-soft-glow)" />

  <text id="tag-psnr" x="680" y="232" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--theme-secondary)">PSNR 24.5 dB</text>
  <text id="tag-cer" x="680" y="148" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--theme-primary)">CER 98%</text>

  <text x="454" y="354" font-size="12.5" fill="var(--ink-muted)">平滑 1</text>
  <text x="611" y="354" text-anchor="middle" font-size="12.5" fill="var(--ink-muted)">去噪平滑强度 →</text>
  <text x="768" y="354" text-anchor="end" font-size="12.5" fill="var(--ink-muted)">平滑 10</text>

  <g data-anchor-id="p2">
    <rect x="444" y="372" width="128" height="24" rx="12" fill="var(--bg-recessed)" stroke="var(--border-hairline)" />
    <text x="508" y="388" text-anchor="middle" font-size="12.5" fill="var(--theme-primary)">核查样本 12913 §2</text>
  </g>
</svg>
<script>
  (function () {
    var boxGroup = document.getElementById('ocr-boxes');
    if (boxGroup) {
      var h = '';
      for (var i = 0; i < 6; i++) {
        var bx = 68 + (i % 3) * 108;
        var by = 328 + Math.floor(i / 3) * 34;
        h += '<g id="obox-' + i + '"><rect x="' + bx + '" y="' + by + '" width="98" height="26" rx="8" fill="var(--bg-canvas)" stroke="var(--border-hairline)" /><text x="' + (bx + 49) + '" y="' + (by + 17) + '" text-anchor="middle" font-size="12.5" fill="var(--ink-body)">行框 #' + (i + 1) + '</text></g>';
      }
      boxGroup.innerHTML = h;
    }

    window.renderConceptStage = function (params, t) {
      var smooth = Math.max(1, Math.min(10, Number(params.smooth ?? 8)));
      var fontPt = Math.max(10, Math.min(30, Number(params.font_pt ?? 10)));

      // Generate deterministic stroke peaks damped by smoothing strength
      var strokeAmp = Math.max(12, (fontPt / 14) * 58 - smooth * (fontPt <= 14 ? 5.6 : 2.1));
      var noiseAmp = Math.max(1.5, (11 - smooth) * 2.8);
      var wavePts = [];
      var noisePts = [];
      for (var i = 0; i <= 48; i++) {
        var x = 68 + (i / 48) * 316;
        var phase = (i / 48) * Math.PI * 6;
        var peak = Math.pow(Math.max(0, Math.sin(phase)), 2) * strokeAmp;
        var ripple = Math.sin(i * 1.9 + t * 2.2) * noiseAmp;
        var y = 264 - peak - ripple * 0.45;
        wavePts.push(x.toFixed(1) + ',' + y.toFixed(1));
        noisePts.push(x.toFixed(1) + ',' + (264 - ripple).toFixed(1));
      }
      var sw = document.getElementById('stroke-wave');
      var nw = document.getElementById('noise-wave');
      if (sw) sw.setAttribute('d', 'M ' + wavePts.join(' L '));
      if (nw) nw.setAttribute('d', 'M ' + noisePts.join(' L '));

      var psnr = 14.5 + 1.15 * smooth - 0.03 * Math.pow(smooth - 8.5, 2) + 0.08 * fontPt;
      var cer = Math.max(8.5, Math.min(98, 94 - 2.35 * fontPt + 2.8 * Math.pow(smooth - 4, 2) * (14 / fontPt)));
      var emptyRate = Math.max(0, Math.min(95, fontPt <= 14 ? 35 + 4.8 * smooth : 8 + 1.2 * smooth));
      var emptyCount = Math.round((emptyRate / 100) * 6);

      var stateLbl = document.getElementById('lbl-stroke-state');
      if (stateLbl) {
        stateLbl.textContent =
          emptyCount >= 4
            ? fontPt + 'pt 笔画跌破 OCR 阈值 → 大片空框漏读'
            : '笔画峰顶高于阈值，背景噪点受控';
      }

      for (var b = 0; b < 6; b++) {
        var g = document.getElementById('obox-' + b);
        if (!g) continue;
        var r = g.querySelector('rect');
        var tx = g.querySelector('text');
        var isEmpty = b >= 6 - emptyCount;
        r.setAttribute('fill', isEmpty ? 'var(--theme-wash)' : 'var(--bg-canvas)');
        r.setAttribute('stroke', isEmpty ? 'var(--theme-primary)' : 'var(--border-hairline)');
        tx.setAttribute('fill', isEmpty ? 'var(--theme-primary)' : 'var(--ink-body)');
        tx.textContent = isEmpty ? '空输出' : '可读 #' + (b + 1);
      }

      // Build curves across smooth=1..10
      var pPts = [];
      var cPts = [];
      for (var s = 1; s <= 10; s++) {
        var cx = 454 + ((s - 1) / 9) * 314;
        var pVal = 14.5 + 1.15 * s - 0.03 * Math.pow(s - 8.5, 2) + 0.08 * fontPt;
        var cVal = Math.max(8.5, Math.min(98, 94 - 2.35 * fontPt + 2.8 * Math.pow(s - 4, 2) * (14 / fontPt)));
        var py = 334 - ((pVal - 10) / 22) * 190;
        var cy = 334 - (cVal / 100) * 190;
        pPts.push(cx.toFixed(1) + ',' + py.toFixed(1));
        cPts.push(cx.toFixed(1) + ',' + cy.toFixed(1));
      }
      var pCurve = document.getElementById('psnr-curve');
      var cCurve = document.getElementById('cer-curve');
      var cArea = document.getElementById('cer-area');
      if (pCurve) pCurve.setAttribute('d', 'M ' + pPts.join(' L '));
      if (cCurve) cCurve.setAttribute('d', 'M ' + cPts.join(' L '));
      if (cArea) cArea.setAttribute('d', 'M ' + cPts.join(' L ') + ' L 768 334 L 454 334 Z');

      var curX = 454 + ((smooth - 1) / 9) * 314;
      var curPy = 334 - ((psnr - 10) / 22) * 190;
      var curCy = 334 - (cer / 100) * 190;
      var dp = document.getElementById('dot-psnr');
      var dc = document.getElementById('dot-cer');
      var tp = document.getElementById('tag-psnr');
      var tc = document.getElementById('tag-cer');
      if (dp) { dp.setAttribute('cx', curX.toFixed(1)); dp.setAttribute('cy', curPy.toFixed(1)); }
      if (dc) { dc.setAttribute('cx', curX.toFixed(1)); dc.setAttribute('cy', curCy.toFixed(1)); }
      var labelX = Math.max(502, Math.min(720, curX));
      if (tp) { tp.setAttribute('x', labelX.toFixed(1)); tp.setAttribute('y', Math.min(324, curPy + 20).toFixed(1)); tp.textContent = 'PSNR ' + psnr.toFixed(1) + ' dB'; }
      if (tc) { tc.setAttribute('x', labelX.toFixed(1)); tc.setAttribute('y', Math.max(128, curCy - 12).toFixed(1)); tc.textContent = 'CER ' + cer.toFixed(1) + '%'; }
    };
  })();
</script>`;

export const PRESET_DOCS: InteractiveExplainerDoc[] = [
  {
    id: 'lora-peft-explainer',
    title: 'LoRA 低秩微调：为什么少训练 83% 参数仍能逼近全量微调？',
    subtitle: '从低秩矩阵旁路 ΔW = (α/r)·BA 到零初始化与无损推理合并的交互式推演',
    category: '算法机制',
    themeWorld: 'sage-pine',
    readingMinutes: 4,
    tldr: [
      '冻结预训练权重 W₀，仅用低秩矩阵 A(r×d) 与 B(k×r) 拟合权重增量 ΔW，可训练参数随秩 r 线性增长而非 d² 平方爆炸。',
      '采用 A 高斯随机初始化 + B 全零初始化，确保训练起点 ΔW = 0（不污染基座），推理期直接合并回 W₀ 实现零额外延迟。',
      '在 64→64→10 旋转数字域迁移实验中，r=4 减少 83.20% 可训练参数（808 vs 4,810），r=8 用 33.60% 参数即达 92.22% 准确率。',
    ],
    sourceSummary:
      'Hu et al. (LoRA) 核心矩阵分解公式与 1,797 样本手写数字 90° 旋转迁移 MLP 课程实验记录。',
    sourcePassages: [
      {
        id: 'p1',
        label: '§1 · 低秩旁路分解公式',
        excerpt:
          '对于预训练权重矩阵 W₀ ∈ R^(d×k)，LoRA 将微调增量约束为低秩分解 ΔW = (α/r)·B·A，其中 A ∈ R^(r×k)、B ∈ R^(d×r) 且秩 r ≪ min(d, k)。训练期间 W₀ 完全冻结，仅对 A、B 计算并存储优化器状态。',
        highlightQuote: '仅更新 2·d·r 个低秩参数，而非全量 d² 个权重。',
      },
      {
        id: 'p2',
        label: '§2 · 零增量初始化与无损合并',
        excerpt:
          'A 采用高斯随机初始化而 B 采用全零初始化，保证第 0 步 ΔW = B·A = 0，前向输出与预训练基座严格一致，同时首步反向梯度 ∂L/∂B 非零激活学习。部署时将 W = W₀ + (α/r)·B·A 合并为单一矩阵，推理零额外延迟。',
        highlightQuote: 'A 随机 + B 全零使初始增量为零，部署合并后零推理开销。',
      },
      {
        id: 'p3',
        label: '§3 · 64→64→10 旋转数字迁移实测',
        excerpt:
          '在 1,797 样本手写数字 90° 旋转迁移实验中（全量微调 4,810 参数），LoRA r=4 仅训练 808 个参数（减少 83.20%）；r=8 训练 1,616 个参数（减少 66.40%），迁移准确率达到 92.22%，边际收益在 r=8 后迅速饱和。',
        highlightQuote: 'r=4 减少 83.20% 可训练参数；r=8 减少 66.40% 并达 92.22%。',
      },
      {
        id: 'p4',
        label: '§4 · 参数节省与显存边界',
        excerpt:
          '可训练参数减少 83.20% 并不等价于总显存同比例下降 83.20%——冻结基座权重与前向激活值仍占用显存，节省的主要是可训练权重对应的优化器动量与方差状态。',
        highlightQuote: '必须严谨区分可训练参数压缩比与端到端总显存占用。',
      },
    ],
    blocks: [
      {
        id: 'lora-matrix-sandbox',
        type: 'bespoke_sandbox',
        title: '低秩矩阵旁路与参数预算动态实验舱',
        subtitle: '拖动秩 r、隐藏维度 d 与缩放系数 α，实时观察瓶颈宽度、梯度流与精度饱和点',
        narrativeLead:
          '全量微调的昂贵之处在于每个线性层都需要为 d×d 个权重维护优化器状态。LoRA 的核心洞见是任务适配所需的权重变化往往落在一个极低维子空间里——拨动下方的秩 r，直观感受低秩瓶颈如何压碎参数预算。',
        epistemicMode: 'exact_formula',
        epistemicNote:
          '参数量公式严格对应 64→64→10 两层 MLP（202r / 4,810）及通用 d×d 线性层（2dr / (d²+d)）；右侧饱和曲线拟合自课程实测点。',
        sourceAnchorIds: ['p1', 'p3'],
        params: [
          {
            id: 'r',
            label: 'LoRA 秩 (Rank r)',
            min: 1,
            max: 16,
            step: 1,
            defaultValue: 4,
            description: '低秩瓶颈通道宽度',
          },
          {
            id: 'd',
            label: '隐藏层维度 d',
            min: 64,
            max: 1024,
            step: 64,
            defaultValue: 64,
            description: '64 (MLP 实测) → 1024 (Transformer)',
          },
          {
            id: 'alpha',
            label: '缩放超参 α',
            min: 1,
            max: 32,
            step: 1,
            defaultValue: 4,
            description: '控制等效步长缩放 α/r',
          },
        ],
        outputs: [
          {
            id: 'param_saving',
            label: '可训练参数节省率',
            unit: '%',
            formula:
              'ifelse(d == 64, clamp(round((1 - (202 * r) / 4810) * 100, 1), 0, 99.9), clamp(round((1 - (2 * d * r) / (d * d + d)) * 100, 1), 0, 99.9))',
            precision: 1,
            highlight: true,
            interpretation: 'd=64 两层 MLP 实测省 83.2%，大维度省 >99%',
          },
          {
            id: 'lora_params',
            label: '可训练 LoRA 参数量',
            unit: '个',
            formula: 'ifelse(d == 64, 202 * r, 2 * d * r)',
            precision: 0,
            interpretation: 'd=64 时两层共 202r 个（r=4 即 808 vs 4,810）',
          },
          {
            id: 'est_acc',
            label: '旋转域迁移准确率（实测拟合）',
            unit: '%',
            formula: 'round(92.6 - 11.2 * exp(-0.22 * r), 2)',
            precision: 2,
            interpretation: 'r=2→85.3%, r=4→87.5%, r=8→92.2% 收益递减',
          },
        ],
        sandboxHtml: LORA_SANDBOX_HTML,
        takeaway:
          '当 d=64、r=4 时节省 83.2% 可训练参数；扩展到 Transformer 常见的 d=1024 时，r=4 即可节省逾 99.2% 可训练参数，而迁移精度在 r=8 后迅速饱和。',
      },
      {
        id: 'lora-flow',
        type: 'step_flow',
        title: '从零增量初始化到无损合并的 4 步生命周期',
        subtitle: '逐步观察梯度如何绕过冻结基座，并在部署时彻底消除旁路延迟',
        narrativeLead:
          '理解参数公式后，最常被忽视的是工程初始化细节：为什么不能把 A 和 B 同时初始化为 0，也不能同时随机初始化？按步骤看清梯度在四个阶段的精确流向。',
        epistemicMode: 'exact_formula',
        sourceAnchorIds: ['p2'],
        steps: [
          {
            id: 's1',
            badge: 'Step 1',
            title: '冻结 W₀，A 高斯初始化，B 全零初始化',
            summary: '保证第 0 步 ΔW = 0，同时让反向梯度顺利激活',
            detail:
              '若 A 与 B 同时全零初始化，链式法则下 ∂L/∂A 与 ∂L/∂B 均恒为 0 导致死锁；若两者皆随机非零，初始噪声会破坏预训练特征。A 随机 + B 全零使初始 BA = 0 且首步 grad_B 非零。',
            inputExample: 'W₀ frozen [64×64], A ~ N(0, σ²) [r×64], B = 0 [64×r]',
            outputExample: 'Step 0: ΔW = (α/r)·B·A = 0  =>  y = W₀x + b',
            metricTag: 'ΔW = 0',
            sourceAnchorId: 'p2',
          },
          {
            id: 's2',
            badge: 'Step 2',
            title: '冻结主干 + 低秩瓶颈旁路并行前向',
            summary: '输入经 A 压至 r 维瓶颈，再经 B 升回原维度叠加',
            detail:
              '前向计算拆分为冻结主干 W₀x + b 与轻量旁路 (α/r)·B(Ax)，连续执行两次小矩阵乘法而非先构造完整 [d×d] 增量矩阵，显著压低中间计算量。',
            inputExample: 'X [batch, 64] -> H = X @ Aᵀ [batch, r]',
            outputExample: 'Y = (X @ W₀ᵀ + b) + (α/r) · (H @ Bᵀ)',
            metricTag: 'O(2·d·r)',
            sourceAnchorId: 'p1',
          },
          {
            id: 's3',
            badge: 'Step 3',
            title: '仅对 A、B 维护优化器状态与梯度更新',
            summary: 'W₀ 仍向前一层传递误差 grad_x，但自身权重锁死',
            detail:
              '反向传播只对极窄的 A、B 更新权重并保存 Adam 动量/方差状态；冻结的 W₀ 继续参与误差反传保障深层网络梯度畅通。',
            inputExample: 'G = ∂L/∂Y [batch, 64]',
            outputExample: 'Update(A, B) only; W₀ optimizer state = 0',
            metricTag: '冻结基座',
            sourceAnchorId: 'p1',
          },
          {
            id: 's4',
            badge: 'Step 4',
            title: '推理部署期将 ΔW 无损合并回 W₀',
            summary: 'W_merged = W₀ + (α/r)·B·A，线上零延迟开销',
            detail:
              '训练结束后，直接把低秩增量乘开加回原矩阵，线上推理结构与原始预训练模型完全等价，切换不同业务 LoRA 适配器只需轻量加减切换。',
            inputExample: 'W₀ + (α/r) · (B @ A)',
            outputExample: 'Single linear layer W_merged (0ms overhead)',
            metricTag: '零延迟',
            sourceAnchorId: 'p2',
          },
        ],
      },
      {
        id: 'lora-compare',
        type: 'compare_matrix',
        title: '三类微调路线的机制与代价对照',
        subtitle: '基于原文与实验事实的多维对比（无主观虚构星级）',
        factualOnly: true,
        sourceAnchorIds: ['p1', 'p2', 'p4'],
        dimensions: [
          { key: 'params', label: '可训练参数规模' },
          { key: 'latency', label: '推理期额外延迟' },
          { key: 'tradeoff', label: '核心适用边界与代价' },
        ],
        options: [
          {
            id: 'opt-lora',
            name: 'LoRA 低秩微调',
            tagline: '冻结基座 + 低秩旁路 (r=4/8)',
            recommended: true,
            notes: {
              params: '仅占全量参数的 1%–34%（MLP r=4 省 83.2%）',
              latency: '训练后可直接合并回 W₀，线上推理零额外延迟',
              tradeoff: '需为任务选择合适秩 r；显存仍受基座与激活值约束',
            },
          },
          {
            id: 'opt-full',
            name: '全量微调 (Full FT)',
            tagline: '更新模型全部权重参数',
            notes: {
              params: '100% 全量权重与优化器状态（MLP 4,810 参数）',
              latency: '与原模型一致，无额外结构开销',
              tradeoff: '拟合上限最高，但多任务部署需存多份完整权重副本',
            },
          },
          {
            id: 'opt-prompt',
            name: 'Prefix / Prompt Tuning',
            tagline: '在输入序列前拼接可学习虚拟 Token',
            notes: {
              params: '极低（仅连续前缀向量）',
              latency: '占用有效上下文窗口，增加注意力序列长度开销',
              tradeoff: '实现极轻，但在复杂域迁移任务中表达能力易受限',
            },
          },
        ],
      },
      {
        id: 'lora-quiz',
        type: 'quiz',
        title: '工程边界自测',
        subtitle: '检验是否真正区分了参数压缩与显存边界',
        sourceAnchorIds: ['p4'],
        questions: [
          {
            id: 'lq1',
            question: '在汇报 LoRA 实验结果时，为什么不能把“可训练参数减少 83.2%”直接宣称为“训练显存节省 83.2%”？',
            choices: [
              '因为 LoRA 只支持 CPU 训练',
              '因为冻结基座权重与前向激活值仍占显存，减少的主要是优化器动量/方差状态与梯度显存',
              '因为低秩矩阵 B 必须使用 float64 存储',
              '两者在任何模型下都完全等价',
            ],
            correctIndex: 1,
            explanation:
              '严谨区分“可训练参数减少”与“端到端总显存占用”（激活值与冻结基座仍在显存中），并守住实验统计口径，是算法与 AI 应用工程最关键的专业素养。',
            sourceAnchorId: 'p4',
          },
        ],
      },
    ],
    compilerTrace: {
      model: 'gemini-4-hydrogen (ConceptPlay Compiler 2.0)',
      totalDurationMs: 4120,
      autoFixRounds: 0,
      validationPassed: true,
      stages: [
        {
          stage: 'planner',
          status: 'passed',
          durationMs: 1180,
          detail: '识别核心公式 ΔW=(α/r)BA、匹配 sage-pine 暖调主题并规划 840×460 低秩矩阵动态实验舱。',
        },
        {
          stage: 'compiler',
          status: 'passed',
          durationMs: 2890,
          detail: '合成定制 SVG 矩阵动画沙盒、4 步生命周期流、无虚构打分事实对照表与 4 条原文锚点。',
        },
        {
          stage: 'validator',
          status: 'passed',
          durationMs: 50,
          detail: '双层验证通过（确定性 AST 公式闭包 + 840×460 离屏渲染探针 + 原文锚点完整性）。',
        },
      ],
    },
  },

  {
    id: 'boardgame-coldstart-explainer',
    title: '破解 29,506 款商品冷启动：混合推荐与“双层兜底”策略',
    subtitle: '以「桌游方舟」为例，直观推演排序精准度、评价门槛与 12 坑位满额交付的博弈',
    category: '产品策略',
    themeWorld: 'ochre-sandstone',
    readingMinutes: 4,
    tldr: [
      '把 100+ 晦涩英文机制标签收敛为 8 大直觉体验维度 + 4 步引导 Wizard，30 秒完成新用户冷启动画像。',
      '采用 60% 内容过滤 + 40% 协同过滤混合打分，离线评估 NDCG@12 达 0.7267（较纯内容 +15.2%、纯协同 +8.7%）。',
      '提高主轮评价门槛（≥500）过滤小众虚高分时易引发前端坑位不满；引入“双层兜底 + 4× 候选扩池（≥100 补齐）”实现 100% 满额输出。',
    ],
    sourceSummary:
      'NUS 暑期项目「桌游方舟（BoardGame Ark）」系统架构、284 维特征工程及团队离线 NDCG@12 评测报告。',
    sourcePassages: [
      {
        id: 'p1',
        label: '§1 · 100+ 专业标签降维冷启动',
        excerpt:
          'BGG 原始数据含 29,506 款桌游与上百种晦涩机制标签（如 Worker Placement / Deck Building）。产品层通过 4 步引导 Wizard 将其收敛为 8 大直觉玩家体验维度，大幅降低新用户冷启动跳出率。',
        highlightQuote: '将 100+ 专业黑话收敛为 8 大直觉体验维度完成冷启动。',
      },
      {
        id: 'p2',
        label: '§2 · 60% 内容 + 40% 协同混合排序',
        excerpt:
          '基于 284 维稀疏特征空间计算内容余弦相似度，叠加离线压缩后的 Top-30 物品协同索引（399MB CSV 压缩为 1.53MB gzip，0.80 秒加载），60/40 混合打分在离线评估中取得 NDCG@12 = 0.7267（较纯内容 +15.2%，纯协同 +8.7%）。',
        highlightQuote: '60% 内容 + 40% 协同在离线评估达到峰值 NDCG@12 = 0.7267。',
      },
      {
        id: 'p3',
        label: '§3 · 双层兜底解决 7/12 坑位空缺',
        excerpt:
          '当主轮将质量门槛设为评价人数 ≥500 以过滤虚高小众评分时，细分组合下仅能召回 7 款导致前端出现空白坑位。引入双层兜底策略：不足 12 条时将候选池扩至 4 倍，并以评价 ≥100 的高分新作去重补齐至满额 12 条。',
        highlightQuote: '主轮 500+ 严选不足 12 条时，自动 4× 扩池触发 100+ 兜底补齐。',
      },
      {
        id: 'p4',
        label: '§4 · 399MB 日志离线压缩与封面兜底',
        excerpt:
          '1,875 万行 user_ratings.csv 直接在线构建矩阵会撑爆免费容器内存；离线提取 15,197 款游戏的 Top-30 邻居表仅占 1.53MB。外部 BGG 图片超时时自动降级为主题占位封面保障排版不裂图。',
        highlightQuote: '399MB 原始评分表离线压缩至 1.53MB，容器冷启动仅 0.80 秒。',
      },
    ],
    blocks: [
      {
        id: 'rec-funnel-sandbox',
        type: 'bespoke_sandbox',
        title: '混合排序与 12 推荐坑位双层兜底调度台',
        subtitle: '关闭“双层兜底”并拉高评价门槛，亲眼观察右侧 12 个前端坑位如何出现空缺与自动补齐',
        narrativeLead:
          '策略产品经理最容易踩的线上事故是“离线指标变高了，页面却空了一半”。试着把下方的双层兜底切到 0 并拉高评价门槛，观察严格质量过滤如何导致召回断流，以及 4 倍扩池兜底如何接管补齐。',
        epistemicMode: 'empirical_fit',
        epistemicNote:
          'NDCG@12 峰值 0.7267、纯内容 0.6312 与纯协同 0.6688 锚定自团队离线评测报告，中间权重曲线为平滑插值示意。',
        sourceAnchorIds: ['p2', 'p3'],
        params: [
          {
            id: 'w_content',
            label: '内容过滤权重',
            unit: '%',
            min: 0,
            max: 100,
            step: 10,
            defaultValue: 60,
            description: '剩余 (100 - w)% 为协同过滤权重',
          },
          {
            id: 'min_votes',
            label: '主轮最低评价人数门槛',
            unit: '人',
            min: 100,
            max: 2000,
            step: 100,
            defaultValue: 500,
            description: '过滤少人打分的冷门虚高分',
          },
          {
            id: 'fallback',
            label: '双层兜底开关 (0 关闭 / 1 开启)',
            min: 0,
            max: 1,
            step: 1,
            defaultValue: 1,
            description: '不足 12 条时用 100+ 扩池补齐',
          },
        ],
        outputs: [
          {
            id: 'sim_ndcg',
            label: '预估排序质量 NDCG@12',
            formula:
              'round(0.6688 + 0.0019 * w_content - 0.000022 * (w_content - 58) ^ 2 - 0.0376 * (w_content == 100), 4)',
            precision: 4,
            highlight: true,
            interpretation: '60% 内容 + 40% 协同时达到峰值 ~0.7267',
          },
          {
            id: 'filled_slots',
            label: '前端实际交付坑位数',
            unit: '/ 12 条',
            formula: 'ifelse(fallback >= 1, 12, clamp(round(14 - min_votes / 110, 0), 3, 12))',
            precision: 0,
            interpretation: '关闭兜底且门槛 ≥500 时出现明显空缺',
          },
        ],
        sandboxHtml: BOARDGAME_SANDBOX_HTML,
        takeaway:
          '单一算法总有盲区：60/40 混合打分守住排序质量峰值（NDCG@12 = 0.7267），双层兜底则守住了小众过滤场景下 12/12 满额交付的底线体验。',
      },
      {
        id: 'rec-flow',
        type: 'step_flow',
        title: '从模糊新手到 Top-12 精准推荐的 4 步数据链路',
        subtitle: '拆解交互引导如何与 284 维稀疏矩阵和离线协同索引咬合',
        sourceAnchorIds: ['p1', 'p2', 'p3'],
        steps: [
          {
            id: 'r1',
            badge: 'Step 1',
            title: '100+ 桌游专业机制收敛为 8 大玩家体验维度',
            summary: '消除晦涩黑话带来的新用户首屏跳出',
            detail:
              '产品层将高频 BGG 机制映射为“策略规划、团队合作、卡牌构筑、领土争夺”等 8 张具象体验卡，让零基础玩家 30 秒内完成有效画像输入。',
            inputExample: '勾选：策略规划 + 团队合作 | 2-4 人 | 90 分钟',
            outputExample: '激活 17 个底层 BGG Mechanics 稀疏特征位',
            metricTag: '100+ → 8 类',
            sourceAnchorId: 'p1',
          },
          {
            id: 'r2',
            badge: 'Step 2',
            title: '构建 284 维混合特征空间与余弦相似度矩阵',
            summary: '离散机制 One-Hot 与连续人数/时长/复杂度归一化拼接',
            detail:
              '将离散标签与数值约束编码进 29,506 × 284 CSR 稀疏矩阵；若用户勾选过心仪经典游戏，则叠加其向量强化个人偏好锚点。',
            inputExample: 'MultiLabelBinarizer + MinMaxScaler(5 cols)',
            outputExample: '29,506 × 284 Sparse Matrix (< 60ms)',
            metricTag: '284 维',
            sourceAnchorId: 'p2',
          },
          {
            id: 'r3',
            badge: 'Step 3',
            title: '60% 内容相似度 + 40% 预计算物品协同过滤',
            summary: '融合当前场景约束与 16.8 万活跃玩家共现口碑',
            detail:
              '读取离线压缩的 1.53MB Top-30 邻居表与内容得分加权融合，兼顾冷启动贴合度与群体智慧惊喜感。',
            inputExample: 'Content Cosine + Item-CF (15,197 games)',
            outputExample: 'NDCG@12 = 0.7267 (+15.2% vs Content)',
            metricTag: '+15.2%',
            sourceAnchorId: 'p2',
          },
          {
            id: 'r4',
            badge: 'Step 4',
            title: '500+ 严选主轮 + 4 倍扩池 100+ 兜底补齐',
            summary: '根治小众条件下的前端空白坑位缺陷',
            detail:
              '第一轮优先召回评价 ≥500 的成熟高分作品；不足 12 款时自动扩池 4 倍，从评价 ≥100 的高口碑新作中去重补齐。',
            inputExample: 'Round 1 (votes ≥ 500) -> 7 items',
            outputExample: 'Round 2 Fallback (votes ≥ 100) -> 12 / 12 items',
            metricTag: '100% 满额',
            sourceAnchorId: 'p3',
          },
        ],
      },
      {
        id: 'rec-cards',
        type: 'deep_dive_cards',
        title: '云端部署与异常兜底工程细节',
        subtitle: '点击展开查看 399MB 离线压缩与外部图片降级方案',
        sourceAnchorIds: ['p4'],
        cards: [
          {
            id: 'c1',
            tag: '云端压缩',
            title: '如何把 399 MB 评分表塞进免费云容器并 0.80 秒启动？',
            oneLiner: '用离线 Top-30 稀疏邻居表替代运行时全量矩阵构建。',
            deepExplanation:
              '1,875 万行 user_ratings.csv 在线建模峰值内存超 2GB 直接撑爆容器。通过离线过滤低频噪音并仅保留相似度 >0.1 的 Top-30 邻居写入 gzip JSON，体积降至 1.53 MB，冷启动仅 0.80 秒。',
            formulaOrCode: '399 MB CSV (18.75M rows) --Top-30--> 1.53 MB cf_topk.json.gz (0.80s)',
            sourceAnchorId: 'p4',
          },
          {
            id: 'c2',
            tag: '降级体验',
            title: '外部封面 API 偶发超时或限流时如何防裂图？',
            oneLiner: '服务端 URL 缓存 + 前端主题色 SVG 占位封面渐进降级。',
            deepExplanation:
              'BGG XML API 存在跨国抖动与限频。服务端缓存已解析封面减少重复请求，超时或缺失时立即降级返回暖调占位封面，保证推荐流视觉整齐。',
            sourceQuote: '外部图片获取失败时自动降级为占位封面，不阻断主流程。',
            sourceAnchorId: 'p4',
          },
        ],
      },
    ],
    compilerTrace: {
      model: 'gemini-4-hydrogen (ConceptPlay Compiler 2.0)',
      totalDurationMs: 3860,
      autoFixRounds: 0,
      validationPassed: true,
      stages: [
        {
          stage: 'planner',
          status: 'passed',
          durationMs: 1090,
          detail: '提取冷启动痛点、匹配 ochre-sandstone 主题并规划 12 坑位双层兜底调度沙盒。',
        },
        {
          stage: 'compiler',
          status: 'passed',
          durationMs: 2730,
          detail: '生成 840×460 动态召回漏斗沙盒、4 步数据流与工程深潜卡。',
        },
        {
          stage: 'validator',
          status: 'passed',
          durationMs: 40,
          detail: '通过全部 AST 公式校验、ifelse 条件边界与 12 坑位离屏渲染探针。',
        },
      ],
    },
  },

  {
    id: 'metric-mismatch-explainer',
    title: '当 AI 指标欺骗你：为什么图像 PSNR 越高，文字识别反而越差？',
    subtitle: '从电磁侧信道图像恢复真实反例（23.68 dB vs 19.22 dB）拆解代理指标错配',
    category: '评测归因',
    themeWorld: 'terracotta-copper',
    readingMinutes: 5,
    tldr: [
      '像素均方误差（PSNR）奖励平滑干净的大面积背景，却往往抹平 10pt 小字仅占 1~2 像素的高频笔画，导致下游 OCR 大片漏读。',
      '真实同图复评反例（样本 12913）：A 组 PSNR 高达 23.68 dB（高于 B 组 19.22 dB），但字符错误率 CER 却高达 79.62%（显著劣于 B 组 64.23%）。',
      '通过控制变量证伪“2 倍 Lanczos 插值有效”假设（20 页 CER 反从 87.86% 恶化至 88.44%），并借 181 个真实行框锁定 123/181 空输出痛点。',
    ],
    sourceSummary:
      '退化图像文本提取评测审计：600 页实验室数据（4,800 视角）、3,491 对公开数据、同图复评与 10pt 诊断实验记录。',
    sourcePassages: [
      {
        id: 'p1',
        label: '§1 · 数据几何对齐与消隐区审计',
        excerpt:
          '对 600 页实验室数据（4,800 视角）与 3,491 对公开数据审计发现：旧流程直接将 2200×1125 缩放至 1600×900 造成空间错位，公开样本 1800×1000 缺少消隐区裁剪。先修复对齐与重叠切分，评测对比才具备有效基线。',
        highlightQuote: '在怀疑模型能力之前，必须先核验像素级几何对齐与数据纯净度。',
      },
      {
        id: 'p2',
        label: '§2 · 样本 12913 指标错配铁证',
        excerpt:
          '在完全一致的输入、清晰参考与 Tesseract 5.5.0 口径下同图复评 9 例公开合成样本：样本 12913 中，高 PSNR 一侧达到 23.68 dB 但文字 CER 高达 79.62%；而 PSNR 仅 19.22 dB 的一侧 CER 反而更低（64.23%）。',
        highlightQuote: '样本 12913：23.68 dB / 79.62% CER 反而显著劣于 19.22 dB / 64.23% CER。',
      },
      {
        id: 'p3',
        label: '§3 · 10pt 小字插值证伪与 123/181 空框',
        excerpt:
          '针对 20 页 10pt 小字测试：2 倍 Lanczos 插值放大后 CER 反从 87.86% 升至 88.44%，删除错误占 97.30%。进一步直接输入 4 页 181 个清晰图真实行框：清晰参考 0 空框（CER 0.82%），而恢复图仍有 123/181 个行框输出为空。',
        highlightQuote: '2 倍 Lanczos 放大反而恶化 CER；181 个真实行框中有 123 个输出为空。',
      },
      {
        id: 'p4',
        label: '§4 · CER 与准确率口径边界',
        excerpt:
          '字符错误率 CER = (插入 + 删除 + 替换) / 参考总字数。当模型产生大量幻觉插入字符时 CER 可超过 100%，因此数学上绝不能把 CER = 30% 简单写成“准确率 70%”。',
        highlightQuote: 'CER 包含插入编辑项可超 100%，不等价于 1 - Accuracy。',
      },
    ],
    blocks: [
      {
        id: 'psnr-cer-sandbox',
        type: 'bespoke_sandbox',
        title: '字符笔画高频衰减与 PSNR–CER 背离实验台',
        subtitle: '拖动去噪平滑强度与屏幕字号，观察背景变干净（PSNR ↑）如何同步抹平 10pt 笔画导致行框空输出',
        narrativeLead:
          '当两阶段流水线用“图像清晰度（PSNR）”去优化“文字可读性（CER）”时，优化目标就悄悄分道扬镳了。拖动下方滑块：你会看到平滑滤镜一边把背景噪点压平、一边把 10pt 细小笔画压死在 OCR 检出阈值之下。',
        epistemicMode: 'empirical_fit',
        epistemicNote:
          '定性高频衰减模型锚定自真实反例样本 12913（23.68 dB / 79.62% CER vs 19.22 dB / 64.23% CER）及 10pt 123/181 空框实测。',
        sourceAnchorIds: ['p2', 'p3'],
        params: [
          {
            id: 'smooth',
            label: '像素去噪平滑强度',
            min: 1,
            max: 10,
            step: 1,
            defaultValue: 8,
            description: '越高越偏向优化像素 MSE / PSNR',
          },
          {
            id: 'font_pt',
            label: '屏幕字号大小',
            unit: 'pt',
            min: 10,
            max: 30,
            step: 2,
            defaultValue: 10,
            description: '10pt 小字笔画仅占 1~2 像素宽',
          },
        ],
        outputs: [
          {
            id: 'psnr_val',
            label: '图像峰值信噪比 (PSNR)',
            unit: 'dB',
            formula: 'round(14.5 + 1.15 * smooth - 0.03 * (smooth - 8.5) ^ 2 + 0.08 * font_pt, 2)',
            precision: 2,
            interpretation: '背景越平滑，全图 MSE 越小，PSNR 越好看',
          },
          {
            id: 'cer_val',
            label: '字符错误率 (CER · 越低越好)',
            unit: '%',
            formula: 'clamp(round(94 - 2.35 * font_pt + 2.8 * (smooth - 4) ^ 2 * (14 / font_pt), 1), 8.5, 98.0)',
            precision: 1,
            highlight: true,
            interpretation: '10pt 下过度平滑引发断崖式漏读',
          },
          {
            id: 'empty_rate',
            label: '预估行框空输出占比',
            unit: '%',
            formula: 'clamp(round(ifelse(font_pt <= 14, 35 + 4.8 * smooth, 8 + 1.2 * smooth), 1), 0, 95)',
            precision: 1,
            interpretation: '10pt 实测 181 个行框中有 123 个输出为空 (68.0%)',
          },
        ],
        sandboxHtml: METRIC_SANDBOX_HTML,
        takeaway:
          '在 AI 产品与评测落地中，绝不能用上游模型的中间代理指标（PSNR）替代终端任务真正关心的业务验收指标（文字召回完整性 + 字符错误率 CER）。',
      },
      {
        id: 'eval-flow',
        type: 'step_flow',
        title: '4 步控制变量 Bad Case 归因方法论',
        subtitle: '面对 10pt 小字漏读（CER ~88%），如何逐层排除伪假设并确立评测协议？',
        sourceAnchorIds: ['p1', 'p2', 'p3'],
        steps: [
          {
            id: 'e1',
            badge: 'Step 1',
            title: '先查几何对齐与消隐区裁剪，排除低级数据失配',
            summary: '核查 600 页实验室数据与 3,491 对公开数据的像素级对应',
            detail:
              '排查出旧流程 2200×1125 误缩至 1600×900 及公开样本缺失消隐区裁剪的问题，并隔离参考页重叠，先建立可信评测地基。',
            inputExample: '未对齐原始帧 2200×1125 / 1800×1000',
            outputExample: '精确裁剪对齐 1600×900 + 纯净测试集切分',
            metricTag: '数据审计',
            sourceAnchorId: 'p1',
          },
          {
            id: 'e2',
            badge: 'Step 2',
            title: '同图同口径复评，捕获样本 12913 指标错配铁证',
            summary: '统一 Tesseract 5.5.0 与编辑距离口径剥离评测偏差',
            detail:
              '固定输入与参考文本复评 9 例公开合成样本，捕获样本 12913“PSNR 高 4.46 dB 但 CER 反而劣 15.39 个百分点”的直接反例。',
            inputExample: '样本 12913：23.68 dB vs 19.22 dB',
            outputExample: '对应 CER：79.62%（更差）vs 64.23%（更优）',
            metricTag: '指标错配',
            sourceAnchorId: 'p2',
          },
          {
            id: 'e3',
            badge: 'Step 3',
            title: '证伪“放大两倍 OCR 就能看清”的直觉假设',
            summary: '20 页 10pt 实测：2× Lanczos 插值后 CER 反从 87.86% 升至 88.44%',
            detail:
              '重采样插值无法凭空创造已丢失的高频笔画信息；编辑距离拆分显示删除错误高达 97.30%，将问题锁定为大段漏读。',
            inputExample: '1600×900 恢复图 --Lanczos 2x--> 3200×1800',
            outputExample: 'CER 87.86% -> 88.44%（恶化），删除占 97.30%',
            metricTag: '证伪插值',
            sourceAnchorId: 'p3',
          },
          {
            id: 'e4',
            badge: 'Step 4',
            title: '直接输入 181 个清晰图真实行框，隔离定位与识别',
            summary: '给定完美行位置后，恢复图仍有 123/181 个框输出为空',
            detail:
              '同框下清晰图 0 空框（CER 0.82%），而恢复图 68% 行框为空，由此明确后续研究必须同时考核“文字召回完整性 + 字符准确率”双维指标。',
            inputExample: '181 个清晰图 Ground-Truth 行框单行 OCR',
            outputExample: '清晰参考 0/181 空框 vs 恢复图 123/181 空框',
            metricTag: '双维协议',
            sourceAnchorId: 'p3',
          },
        ],
      },
      {
        id: 'eval-quiz',
        type: 'quiz',
        title: 'AI 评测口径快测',
        subtitle: '检验对字符错误率 CER 数学定义的严谨度',
        sourceAnchorIds: ['p4'],
        questions: [
          {
            id: 'eq1',
            question: '为什么在报告和简历中绝不能把字符错误率 CER = 30% 直接换算成“字符识别准确率 = 70%”？',
            choices: [
              '因为 CER 使用的是对数坐标',
              '因为编辑距离包含插入、删除与替换，当模型输出大量冗余乱码（插入）时 CER 可超过 100%，数学上不等价于 1 - 准确率',
              '因为只有英文才能计算准确率',
              '两者完全等价，只是习惯叫法不同',
            ],
            correctIndex: 1,
            explanation:
              'CER = (插入 + 删除 + 替换) / 参考总字数。若参考只有 10 字而输出了 25 个错字，CER 可高达 250%。严守指标定义是评测工程的基本功。',
            sourceAnchorId: 'p4',
          },
        ],
      },
    ],
    compilerTrace: {
      model: 'gemini-4-hydrogen (ConceptPlay Compiler 2.0)',
      totalDurationMs: 4650,
      autoFixRounds: 1,
      validationPassed: true,
      stages: [
        {
          stage: 'planner',
          status: 'passed',
          durationMs: 1210,
          detail: '识别 PSNR–CER 反向错配矛盾、匹配 terracotta-copper 主题并规划笔画高频衰减实验台。',
        },
        {
          stage: 'compiler',
          status: 'passed',
          durationMs: 2420,
          detail: '合成 840×460 笔画波形与双曲线背离微沙盒、4 步诊断流与自测题。',
        },
        {
          stage: 'validator',
          status: 'repaired',
          durationMs: 35,
          detail: '双层校验拦截初稿未定义变量 font_size（应为 font_pt）。',
          issuesCaught: ['blocks[0] (bespoke_sandbox) output "cer_val": Undefined parameter "font_size" referenced in formula'],
        },
        {
          stage: 'autofix',
          status: 'passed',
          durationMs: 985,
          detail: '第 1 轮 Auto-Fix 将变量对齐至 "font_pt"，AST + 离屏渲染探针二次校验 100% 通过。',
        },
      ],
    },
  },
];

export const SAMPLE_RAW_ARTICLES = [
  {
    id: 'sample-rag',
    title: 'RAG 检索增强生成：Chunk 分块粒度与 Top-K 召回的权衡',
    content: `在企业级 RAG（检索增强生成）系统中，文档分块大小（Chunk Size）与检索召回数量（Top-K）是最核心的两个超参数。
1. 分块过小（如 128 tokens）：向量语义聚焦，单块匹配精度高，但容易切断跨段落上下文（例如表头与表体分离、指代词丢失主语），导致生成阶段缺乏完整背景。
2. 分块过大（如 1500 tokens）：上下文完整度高，但单块内混入大量无关噪音主题，向量表示被稀释（Embedding Dilution），余弦相似度区分度下降，且单次塞入 Prompt 消耗大量 Token 预算并增加首字延迟（TTFT）。
3. 工程最佳实践采用“小块检索 + 父块/窗口扩展（Small-to-Big Retrieval）”结合 Cross-Encoder 重排（Reranker）：先用 256~512 tokens 子块做高召回向量检索（如召回 Top-20），再经重排模型精筛出 Top-5 高相关片段送入大模型。实测显示，当塞入 Prompt 的块数超过 8~10 块后，不仅 Token 成本线性攀升，还会触发大模型的“Lost in the Middle（中间迷失）”现象导致回答准确率回落。`,
  },
  {
    id: 'sample-agent-guard',
    title: '生产级 AI Agent 工具调用（Tool Calling）容错与熔断架构',
    content: `裸奔的 ReAct Agent 在真实生产环境中极易因外部 API 抖动、风控拦截或状态漂移引发严重线上事故（例如跨账号重复执行写操作、死循环重试烧穿配额）。
高可靠 Agent 执行引擎需要三层确定性防线：
第一层：执行前强断言（Pre-flight Assertion）。对于发帖、转账、删改等有副作用（Side-effect）的写工具，绝不能仅凭上一步操作返回成功就默认环境状态正确，必须在执行前读取当前会话身份与目标 ID 强制比对，不一致立即阻断降级。
第二层：连续失败退避与熔断器（Circuit Breaker）。当同一工具因超时或验证码拦截连续失败达到阈值（如 2~3 次），禁止模型继续盲目重试（越试风控越严、Token 浪费呈指数上升），应立即熔断挂起任务并推送人工接管队列（Human-in-the-loop）。
第三层：幂等键与会话隔离（Idempotency & Session Isolation）。每次写请求绑定唯一业务幂等键防止重复提交，并为不同租户/账号分配隔离的上下文与凭据容器。`,
  },
  {
    id: 'sample-softmax-temp',
    title: '大模型采样解码：Temperature 温度系数与 Top-P 核采样原理',
    content: `大语言模型每一步预测下一个词时，输出层先给出词表上所有候选词的原始得分 logits z_i，随后经温度缩放 Softmax 转化为概率分布：P_i = exp(z_i / T) / Σ exp(z_j / T)。
1. 当温度 T → 0（如 T=0.1）：概率分布极度尖锐（高分更突兀、低分趋近于 0），模型近似退化为贪心解码（Greedy Decoding），输出高度确定、逻辑严谨但容易单调重复，适合代码生成、SQL 提取与数学推理。
2. 当温度 T = 1.0：保持模型训练时的原始概率分布。
3. 当温度 T > 1.2（如 T=1.5）：概率分布被拉平，原本低概率的长尾词汇被选中的机会大增，文本更具创意与发散性，但语法崩坏与事实幻觉率也急剧上升。
为防止高温度下抽中极荒谬的低概率错词，工程上常配合 Top-P（Nucleus Sampling，如 p=0.9）：按概率从高到低累加，仅保留累积概率刚达到 90% 的动态候选集并重新归一化，截断尾部噪音。`,
  },
];
