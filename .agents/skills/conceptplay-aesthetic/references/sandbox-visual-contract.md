# AI-Compiled Fixed-Stage Interactive Sandbox Visual Contract

> Injected into ConceptPlay's Gemini 4 Compiler System Prompt and the isolated interactive sandbox stylesheet so every runtime-compiled visual matches the Warm Luminescent Paper-Technical host aesthetic and never suffers responsive text collisions or frame drift. Synthesized with `html-animation` Fixed Logical Stage & Deterministic Render laws.

## 1. Guaranteed Injected CSS Variables

Every compiled interactive visual runs inside a themed host/sandbox container where these variables are guaranteed to be defined:

```css
--bg-canvas        /* #FAF9F5 warm parchment canvas */
--bg-surface-soft  /* #F5F0E8 soft warm stone */
--bg-recessed      /* #EFE9DE oat-toned inset track / surface */
--ink-primary      /* #141413 warm charcoal ink */
--ink-body         /* #3D3D3A warm reading ink */
--ink-muted        /* #6C6A64 axis labels & captions */
--border-hairline  /* rgba(20, 20, 19, 0.08) subtle structural gridlines */
--theme-primary    /* Content-matched low-saturation primary accent */
--theme-secondary  /* Content-matched analogous secondary accent */
--theme-wash       /* Soft tinted fill for active regions / highlights */
--theme-glow       /* Translucent glow color for SVG filters & halos */
```

## 2. Iron Law 1 — Fixed Logical Coordinate Stage (`840 × 460`) + Fluid Scale

Borrowed from `html-animation` (`procedural-canvas-animation`) to eliminate LLM responsive-layout breakage and text/arrow collisions:

1. **Fixed Logical Stage**: Every compiled SVG or Canvas MUST operate inside a fixed logical coordinate space of **`840 × 460`** (`viewBox="0 0 840 460" preserveAspectRatio="xMidYMid meet"` for SVG, or DPI-scaled `840×460` logical Canvas scaled smoothly to container width).
2. **Safe Inset Frame**: Keep all nodes, labels, axes, and annotations strictly inside the safe bounding box `x: 28..812`, `y: 28..432` (`28px` margin on all four edges) so nothing ever clips.
3. **CJK Anti-Collision Geometry Rules**:
   - Minimum SVG/Canvas `<text>` size: **`12.5px`** (never microscopic `<10px` annotations).
   - Estimate CJK label width before placing boxes/nodes: `estimatedWidth = chineseChars * 13.5 + latinChars * 7.5 + 24` px. Size node rectangles to exceed `estimatedWidth` with at least `16px` horizontal breathing room.
   - **Direct Inline Labeling**: Place concise labels directly beside curves, matrices, or edges using short `1.2px` leader lines with `3px` circular anchor dots instead of detached external legend boxes.

## 3. Iron Law 2 — Pure Deterministic `render(t, params)` & Compositor-Only Transitions

1. **Pure Function of Time & Parameters**: Continuous visual motion (gradient flow pulses, matrix rank projection highlights, wave phases, routing signal packets) MUST be computed deterministically from `(elapsedTime, params)` using `Math.sin` / linear phase modulo / `lerp`.
   - **BANNED**: Calling `Math.random()` inside animation loops or accumulating unbounded stateful velocity drift that breaks on pause, scrub, or slider drag.
2. **Explicit GPU-Safe Transitions Only**: Never use a blanket `all` transition keyword. Use explicit property lists (`transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out;`) and enforce `font-variant-numeric: tabular-nums` on every live readout.

## 4. Standard Reusable SVG `<defs>` Warm Glow & Flow Kit

Every compiled SVG sandbox inherits (or declares) this canonical `<defs>` block so luminous trajectories and focal halos stay cohesive across every compiled article:

```xml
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
```

## 5. Palette Inheritance, Concept Topology & Epistemic Honesty

1. **Strict Palette Inheritance**: Ban raw neon/primary RGB (`#FF0000`, `#00FF00`, `#0000FF`, `#2563EB`, `#0F172A`). Every stroke, fill, gradient, and label MUST reference `var(--theme-*)` / `var(--ink-*)` tokens.
2. **Concept-Specific Visual Topology (Anti-Generic-Chart Rule)**:
   - *Matrix / Tensor / Attention / Compression*: Live geometric matrix/block grids with animated rank slices, dimension callouts, and glowing projection paths.
   - *Architecture / Agents / Routing / Protocols*: Interactive node-edge topology / state-machine switchboards with toggleable fault injectors and deterministic glowing signal pulses along active edges.
   - *Trade-offs / Thresholds / Distributions / Metrics*: Interactive curves with draggable threshold markers, shaded gain/loss zones (`url(#cp-area-wash)`), and tabular live readouts.
3. **Epistemic Honesty Stamp**: Every compiled interactive chamber MUST declare `epistemicMode`:
   - `exact_formula`: Verbatim equation or verified table from the source text (must bind `sourceAnchorId`).
   - `empirical_fit`: Smooth curve interpolated from empirical benchmark points reported in the source text.
   - `conceptual_model`: Qualitative mechanism / state-machine / fault-injection simulator — **strictly forbidden from fabricating fake 1–5 star ratings or invented linear formulas**.
4. **Source Grounding Hook**: Every key formula, state, or insight binds a `sourceAnchorId` (e.g., `p-2`) so clicking its oat-toned `[§2]` provenance badge immediately opens and highlights the exact supporting passage in the host's Source Grounding Drawer.
