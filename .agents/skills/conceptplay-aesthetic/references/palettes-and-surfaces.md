# Palettes, Claude/Anthropic Warm Ramp, OKLCH Adaptive Themes & Tactile Surfaces

> Synthesized from `VoltAgent/awesome-design-md` (`claude/DESIGN.md` & `anthropic/DESIGN.md`), `pbakaus/impeccable/colorize.md`, `MengTo/light-mode-paper-technical`, `MengTo/clean-minimal-beige-light-mode`, `MengTo/beautiful-shadows`, and `jakubkrehel/surfaces.md`.

## 1. Measured Warm Paper-Technical Neutrals & Warm Obsidian Contrast

Anchored directly on reverse-engineered Claude / Anthropic warm ivory editorial tokens — zero stark `#FFFFFF` on cold gray, zero `#000000` dead black, and warm obsidian (`#181715`) replacing cold `#0F172A` slate-navy for code/AST/trace inspection panels:

```css
:root {
  /* Layered Warm Paper Surfaces (Claude / Anthropic Measured Ramp) */
  --bg-canvas: #faf9f5;                         /* oklch(0.982 0.008 85) - sunlit parchment reading canvas */
  --bg-surface-soft: #f5f0e8;                   /* oklch(0.960 0.012 82) - outer architectural field / soft sections */
  --bg-recessed: #efe9de;                       /* oklch(0.938 0.016 80) - oat-toned pills, slider tracks & inset wells */
  --bg-strong: #e8e0d2;                         /* oklch(0.912 0.020 78) - active oat surfaces & hover tracks */
  --bg-elevated: rgba(255, 253, 249, 0.84);     /* frosted elevated glass chamber */

  /* Warm Obsidian Dark Surfaces (Code / JSON AST / Compiler Trace Only) */
  --bg-obsidian: #181715;
  --bg-obsidian-elevated: #252320;
  --ink-on-obsidian: #faf9f5;
  --ink-on-obsidian-muted: #a09d96;

  /* Warm Ink Hierarchy (hue-derived, never cold slate gray) */
  --ink-primary: #141413;                       /* WCAG AAA on parchment */
  --ink-body: #3d3d3a;                          /* WCAG AA calm reading prose */
  --ink-muted: #6c6a64;                         /* secondary descriptions */
  --ink-subtle: #8e8b82;                        /* captions, timestamps, axis ticks */

  /* Hairlines & Specular Edge Highlights */
  --border-hairline: rgba(20, 20, 19, 0.08);    /* ~#e6dfd8 */
  --border-strong: rgba(20, 20, 19, 0.14);      /* ~#dedcd1 */
  --inner-top-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.88);
}
```

## 2. Four Content-Adaptive Low-Saturation OKLCH Theme Worlds

The compiler assigns one `themeWorld` per compiled document based on its domain gene. All 4 worlds share balanced perceptual lightness and low chroma (`C <= 0.11`) so contrast stays effortlessly readable while every article gains a distinct, subject-faithful atmosphere:

| Theme World ID | Best Suited Domains | Primary Accent (`--theme-primary`) | Secondary Analogous (`--theme-secondary`) | Soft Wash (`--theme-wash`) | Ambient Glow (`--theme-glow`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `sage-pine` | Math, ML/PEFT, Algorithms (e.g., LoRA) | `oklch(0.48 0.085 168)` (`#2F6F62`) | `oklch(0.58 0.070 150)` (`#568265`) | `oklch(0.950 0.022 165)` (`#EAF3F0`) | `rgba(68, 148, 130, 0.22)` |
| `ochre-sandstone` | Product Strategy, Economics, RecSys (e.g., BoardGame Ark) | `oklch(0.54 0.105 58)` (`#9C6328`) | `oklch(0.62 0.090 78)` (`#A98038`) | `oklch(0.955 0.025 68)` (`#F7EFE4`) | `rgba(196, 132, 58, 0.22)` |
| `slate-indigo` | Systems Architecture, Agents, Distributed Infra | `oklch(0.47 0.085 258)` (`#435A84`) | `oklch(0.57 0.065 235)` (`#58758E`) | `oklch(0.952 0.018 252)` (`#EDF1F7`) | `rgba(82, 114, 172, 0.20)` |
| `terracotta-copper` | Signal Processing, Hardware, Empirical Eval (e.g., TEMPEST) | `oklch(0.52 0.110 38)` (`#A4523B`) | `oklch(0.60 0.080 55)` (`#AD714B`) | `oklch(0.954 0.022 42)` (`#F8EEEA`) | `rgba(192, 98, 70, 0.22)` |

### Color Dosage Rules
- **Rarity gives accent force**: Let warm parchment & oat-stone carry 88–92% of the viewport. Reserve `--theme-primary` for active controls, primary data trajectories, and focused provenance anchors; never flood large header banners with solid saturated fills.
- **Warm semantic status**: Pair status cues with icon/shape/text labels (`success #4E9460`, `warning #B58420`, `error #B84A3E`), never color alone.

## 3. Six-Layer Warm Umber Elevation Shadows

Replace flat Tailwind shadows with multi-layered warm umber shadows (`rgba(32, 26, 18, ...)`) combined with `--inner-top-highlight`:

```css
:root {
  /* Compact oat pills, tactile slider thumbs, segmented toggles */
  --shadow-sm:
    0 2px 3px -1px rgba(32, 26, 18, 0.09),
    0 1px 0 0 rgba(32, 26, 18, 0.03),
    0 0 0 1px rgba(32, 26, 18, 0.07),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);

  /* Interactive experiment chambers & elevated editorial surfaces */
  --shadow-md:
    0 0 0 1px rgba(32, 26, 18, 0.05),
    0 1px 2px -0.5px rgba(32, 26, 18, 0.05),
    0 4px 8px -2px rgba(32, 26, 18, 0.05),
    0 12px 24px -6px rgba(32, 26, 18, 0.06),
    0 24px 48px -12px rgba(32, 26, 18, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.85);

  /* Floating drawers, Compilation Theater modal, lifted 3D focal stages */
  --shadow-lg:
    0 2.8px 2.2px rgba(32, 26, 18, 0.028),
    0 6.7px 5.3px rgba(32, 26, 18, 0.040),
    0 12.5px 10px rgba(32, 26, 18, 0.050),
    0 22.3px 17.9px rgba(32, 26, 18, 0.060),
    0 41.8px 33.4px rgba(32, 26, 18, 0.072),
    0 80px 64px rgba(32, 26, 18, 0.095),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}
```

## 4. Concentric Geometry & CJK / Latin / Math Editorial Typography

- **Concentric Border Radius**: When nesting an inner element inside a padded shell (`padding <= 24px`), enforce `outerRadius = innerRadius + padding` (e.g., `24px` outer shell + `8px` padding -> `16px` inner panel).
- **Editorial Type Scale (Claude / Anthropic Cadence adapted for CJK)**:
  - **Display / Headings**: `--font-display: 'Newsreader', 'Noto Serif SC', Georgia, serif`, weight `400–500` (never `800` on CJK!), tight tracking `-0.025em`, `line-height: 1.18`.
  - **Reading Body**: `--font-sans: 'Plus Jakarta Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif`, `16.5px`, weight `400`, `line-height: 1.72`, `max-width: 65ch`.
  - **Section Lead & Labels**: weight `500–600`, sentence case, untracked (ban ALL-CAPS tracked eyebrows).
  - **Formulas, Metrics & Source Anchors**: `--font-mono: 'JetBrains Mono', ui-monospace, monospace` with `font-variant-numeric: tabular-nums`.
- **Optical Alignment**: Icon + label buttons use `icon-side padding = text-side padding - 2px`; triangular play icons shift `+1px` right.
