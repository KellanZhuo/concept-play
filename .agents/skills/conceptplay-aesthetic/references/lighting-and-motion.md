# Optical Lighting, Multi-Layer Parallax & Kinetic Choreography

> Synthesized from `MengTo/gradient-border-flashlight`, `MengTo/progressive-blur`, `MengTo/beam-glow-states`, `emilkowalski/choreograph`, `emilkowalski/animate`, `jakubkrehel/animations.md`, `LottieFiles/motion-design-skill` (`ambient-continuous`, `timing-easing-tables`), `greensock/gsap-skills` (`scrolltrigger`), and `vercel-labs/agent-skills` (`react-view-transitions`).

## 1. Four Optical Lighting & Spatial Layers

### Layer 1: Unsynced Ambient Warm Volumetric Mesh Drift
- Render a GPU-composited backdrop containing 2–3 soft radial light pools (`var(--theme-glow)` + warm champagne `rgba(232, 206, 165, 0.24)`).
- **20% Ambient Energy Rule** (`LottieFiles/motion-design-skill`): Ambient motion amplitude never exceeds 20% of primary interactive motion; cap ambient motes/particles strictly at `< 18` elements (`transform` + `opacity` only).
- **Unsynced Multi-Layer Float**: Desynchronize ambient cycles so layers never bob in mechanical lockstep:
  - Layer A: `4000ms`, `±10px` Y drift, `0%` phase offset.
  - Layer B: `5500ms`, `±8px` Y drift, `30%` phase offset.
  - Layer C: `3500ms`, `±12px` Y drift, `60%` phase offset.
- **Periodic Specular Shimmer / Gleam**: Optional subtle `0% -> 28% -> 0%` left-to-right gleam (`1800ms` sweep + `3500ms` rest pause) on active compilation badges or newly unlocked insights.

### Layer 2: Pointer-Driven Specular Flashlight Rim & Surface Glow
- Attach **one** document-level `pointermove` listener throttled via `requestAnimationFrame`.
- Track visible interactive stages via `IntersectionObserver`; batch `getBoundingClientRect()` reads before writing CSS variables.
- Write unclamped `--spot-x` and `--spot-y` (in `px`) to nearby cards so adjacent borders across gutters catch the same pointer light simultaneously:
  ```ts
  const x = pointer.x - rect.left;
  const y = pointer.y - rect.top;
  const dx = Math.max(0, -x, x - rect.width);
  const dy = Math.max(0, -y, y - rect.height);
  const lit = Math.hypot(dx, dy) < 280;
  ```
- Inside each stage, mount a `pointer-events: none; aria-hidden="true"` overlay:
  - **Surface pool**: `radial-gradient(280px circle at var(--spot-x) var(--spot-y), var(--theme-glow), transparent 72%)` at `0.10–0.14` opacity.
  - **1px Specular Rim**: `::before` pseudo-element with the same radial center, brighter core, masked to a 1px perimeter via `mask-composite: exclude` (`-webkit-mask-composite: xor`).
- Enable only on fine-pointer hover devices (`@media (hover: hover) and (pointer: fine)`).

### Layer 3: Stepped Progressive Viewport Edge Blur
- Beneath the floating top navigation bar, mount a `pointer-events: none` `.progressive-blur-top` strip (`height: 76px`) using 5–6 stepped `backdrop-filter: blur(0.5px -> 1px -> 2px -> 4px -> 8px)` masked bands so scrolling editorial prose melts smoothly into warm frosted parchment with zero hard seam.

### Layer 4: Multi-Layer Parallax & Tactile 3D Perspective Stage
- **Parallax Speed Ratios** (`LottieFiles/motion-design-skill`):
  - Deep backdrop texture: `0.1x`
  - Ambient glow washes: `0.2x`
  - Elevated interactive stage frame: `0.5x` (`±12px` max pointer parallax, `150ms` lerp)
  - Reading prose & body text: **`0x` (NEVER parallax reading text!)**
- **3D Spring Tilt Guard**: Outer showcase chambers may apply spring-damped perspective (`perspective(1200px) rotateX(...) rotateY(...)`, clamped to `±2.2deg`), **automatically paused** while the pointer is inside active control zones (sliders, clickable diagram nodes, copyable code) so controls never shift beneath the hand.
- Custom `<TactileSlider>` controls use a recessed `--bg-recessed` track, glowing `--theme-primary` fill (`transform: scaleX(...)` — never animating `width`!), elevated circular thumb with `--shadow-sm`, and `:active { transform: scale(0.97); }`.

## 2. Directional Timing, Asymmetry & Scroll-Linked Choreography

### Premium Timing Scale & Exit Asymmetry
- **Micro-controls / Buttons / Toggles**: `120–180ms` (`ease-out` enter, never `ease-in`).
- **Panels / Drawers / Popovers**: `320–420ms` (`spring` or MD3 Emphasized `cubic-bezier(0.05, 0.7, 0.1, 1)`).
- **Dramatic Hero / Stage Reveal**: `550–800ms` (rare first-load delight budget).
- **Exit Asymmetry Rule**: Exit duration = **`65–75%` of Entrance duration** so dismissing panels feels crisp and responsive.

### Role Casting (Never Uniform Metronome Stagger)
Assign every moving element ONE role before setting timing:
- **Lead** (Article Title + Core Thesis / Active Stage): Moves first, travels furthest (`y: 22 -> 0`, `opacity: 0 -> 1`, `filter: blur(8px) -> blur(0px)`), spring `{ type: "spring", stiffness: 210, damping: 26, mass: 0.9 }`.
- **Support** (Primary Interactive Chamber / Key Controls): Overlaps Lead by `80–110ms`, shorter lift (`y: 16 -> 0`, `scale: 0.985 -> 1`).
- **Decoration** (Pills, ambient aura, hairlines): Opacity fade in place only; zero translation.
- **Static**: Containers whose children animate stay still (never animate parent entrance AND stagger children simultaneously).

### Scroll-Driven Progress & Native View Transitions
- **Scroll-Linked Hairline Progress & Section Focus** (`gsap-skills` & Motion `useScroll`):
  - Drive a hairline top reading progress beam (`transform: scaleX(progress)`, `transform-origin: left`) and chapter focus cues directly from scroll position.
  - Never animate a pinned container itself; animate only its children, and clean up scroll listeners/triggers on unmount.
- **Shared-Element Morphing (`View Transitions API` + `AnimatePresence mode="popLayout"`)**:
  - Progressively enhance document switches and Source Grounding Drawer transitions with `document.startViewTransition` (graceful fallback on unsupported browsers) paired with `AnimatePresence mode="popLayout"` and `layoutId` spring highlights (`stiffness: 340, damping: 32`).
  - Use directional slides ONLY for hierarchical depth (list -> detail, step prev/next); use calm crossfade (`blur(2px) -> 0`) for lateral tab swaps.

### Compilation Luminous Theater (Delight Tier)
- During live Gemini 4 compilation, mount a persistent traveling **Border Beam** (`pulse-inner` + warm theme gradient sweep) that toggles `active` for smooth fade-out, driving Planner -> Bespoke Visual Synthesis -> Dual Verification -> Crystallize stage handoffs.

### Strict Performance & Reduced Motion Gate
- **Zero layout thrashing**: Animate ONLY `transform`, `opacity`, `filter`, and SVG `stroke-dashoffset`. Never animate `width`, `height`, `top`, `left`, `margin`, or `padding`.
- **Interruptibility**: Every interactive toggle/drawer must smoothly retarget mid-flight.
- **Reduced Motion**: Under `@media (prefers-reduced-motion: reduce)`, collapse transforms, blurs, parallax, and beams to instant opacity transitions while preserving all semantic states.
