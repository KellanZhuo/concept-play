---
name: conceptplay-aesthetic
description: >-
  Warm Luminescent Paper-Technical Design, OKLCH Adaptive Color, Specular Lighting, and Spring Choreography System for ConceptPlay 2.0. Activate whenever designing, refactoring, styling, animating, or reviewing UI components, layouts, or AI-compiled interactive visual sandboxes in ConceptPlay.
---

# ConceptPlay Aesthetic & Motion System (v2)

> Distilled from ten top open-source design-engineering repositories: `anthropics/skills` (`frontend-design`), `VoltAgent/awesome-design-md` (`claude` & `anthropic`), `Nutlope/hallmark` (`The Floor`), `pbakaus/impeccable` (`mode-read`, `colorize`, `distill`, `overdrive`), `Leonxlnx/taste-skill`, `emilkowalski/skills` (`choreograph`, `animate`, `ui-cheatsheet`), `MengTo/Skills` (`light-mode-paper-technical`, `clean-minimal-beige-light-mode`, `beautiful-shadows`, `gradient-border-flashlight`, `progressive-blur`, `beam-glow-states`), `jakubkrehel/make-interfaces-feel-better` (`surfaces`, `animations`), `LottieFiles/motion-design-skill` (`ambient-continuous`, `timing-easing-tables`), `greensock/gsap-skills` (`scrolltrigger`), `vercel-labs/agent-skills` (`react-view-transitions`), and `html-animation` (Fixed Logical Stage + Pure Deterministic `render(t, params)`).

## North Star Direction

**Warm Luminescent Paper-Technical Editorial**:
- Pair a calm, warm sunlit parchment reading canvas (`#FAF9F5` framed inside `#F5F0E8` / `#EFE9DE` oat-stone layers, with warm obsidian `#181715` for code/AST contrast moments) with content-adaptive low-saturation OKLCH analogous themes, pointer-driven specular rim light, multi-layer parallax, 3D spring elevation, and sweeping interruptible choreography.
- **Core balance**: Minimalist first-screen density (`<= 80` words above the fold, zero nested box clutter) creates the physical room where rich ambient light, multi-layer shadows, and expressive motion feel refined rather than noisy.

## Progressive Reference Map

Load the specialized reference file matching your current task:
- **Colors, Claude/Anthropic Warm Ramp, OKLCH Themes & Tactile Surfaces**: [palettes-and-surfaces.md](./references/palettes-and-surfaces.md)
- **Optical Lighting, Multi-Layer Parallax, View Transitions & Spring Choreography**: [lighting-and-motion.md](./references/lighting-and-motion.md)
- **AI-Compiled Fixed-Stage Interactive Sandbox Visual Contract**: [sandbox-visual-contract.md](./references/sandbox-visual-contract.md)

## Non-Negotiable Floor & Anti-Slop House Rules

These rules override default Tailwind/LLM UI instincts and are never waivable:

1. **First-Screen 80-Word Budget (`1280×800` Fit)** (`Nutlope/hallmark`):
   - Above the fold at `1280×800`, show ONLY the editorial display headline, one crisp thesis sentence, compact oat-toned pill controls/anchors, and the opening of the primary interactive visual signature.
   - Never dump a multi-bullet TL;DR wall or 3-row switcher grid above the first interactive moment; route deep summaries into progressive disclosure.
2. **Token-Only Colors & Typography** (`Nutlope/hallmark`):
   - Every color and font family MUST reference a CSS custom property declared in `:root` or a `[data-theme]` block. Zero literal hex colors or inline `font-family` strings outside token definitions.
3. **Zero Box-in-Box Pollution & Zero SaaS Template Tells** (`impeccable/distill`, `anthropics/skills`, `taste-skill`):
   - Never nest bordered cards inside bordered cards (`max nesting depth = 1` visible frame per section). Separate sections with generous whitespace (`40px–72px`) and quiet tonal elevation.
   - **BANNED**: Cold `#FFFFFF` colliding with `#0F172A` slate-navy headers; `#2563EB` electric royal blue; tracked-out ALL-CAPS eyebrows joined by middle dots (`SIMULATOR · 实验`); trailing `→` on button/link copy; unstyled browser-native `<input type="range">`; uniform `rounded-xl` with flat `rgba(0,0,0,0.1)` shadows.
4. **Windows-Safe Viewport & GPU Compositor-Only Motion** (`Nutlope/hallmark`, `gsap-skills`, `rbaumier`):
   - Set `overflow-x: clip` on both `html` and `body` — **NEVER** `100vw` (causes horizontal scrollbar jitter on Windows) and **NEVER** `overflow-x: hidden` (breaks `position: sticky`).
   - **NEVER** use a blanket `all` transition keyword; **NEVER** animate layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`). Animate strictly GPU compositor properties (`transform`, `opacity`, `filter`, SVG `stroke-dashoffset`).
5. **Shell vs. Reading Column Separation & CJK Editorial Balance** (`impeccable/mode-read`, `claude/DESIGN.md`):
   - Keep app chrome (article switcher, compile trigger, export, AST inspector) inside a quiet floating frosted bar / slide-over drawer.
   - Keep reading prose calm at `60–68ch` (`16.5px`, `line-height: 1.72`), lock CJK font weights strictly to `400 / 500 / 600` (ban `800+` which blobs Chinese strokes), pair serif display headlines (`400–500`, `-0.025em` tracking) with humanist sans body, and style inline source anchors `[§2]` as subtle oat-toned (`--bg-recessed`) pills.
6. **Optical Precision & Interruptible Feel** (`jakubkrehel` & `emilkowalski`):
   - Enforce `font-variant-numeric: tabular-nums` on all live/animated numbers.
   - Calculate nested corner radii concentrically (`R_outer = R_inner + padding` when `padding <= 24px`).
   - Apply optical padding to icon + text buttons (`icon-side padding = text-side padding - 2px`).
   - Every interactive transition must be interruptible (`ease-out` or spring physics), expose instant `:focus-visible`, and honor `prefers-reduced-motion`.

## Pre-Commit Self-Check Gate

Before marking any UI work done:
1. Inspect the rendered viewport in a real browser (`1440×900`, `1280×800`, and `390px`).
2. Confirm the `1280×800` first screen obeys the `<= 80` word budget with ONE unmistakable visual focal point; remove at least one unnecessary border or badge per pass.
3. Verify WCAG AA contrast (`>= 4.5:1` body text, `>= 3:1` large text & interactive controls) across all 4 adaptive OKLCH theme worlds and obsidian code surfaces.
4. Test pointer movement across neighboring stages (specular flashlight continuity), mid-flight drawer interruption, Windows horizontal overflow (`scrollWidth <= clientWidth`), and smooth slider dragging without jitter.
