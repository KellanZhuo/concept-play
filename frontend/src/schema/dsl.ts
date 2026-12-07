/**
 * ConceptPlay 2.0 Interactive Explainer DSL (Domain-Specific Language)
 *
 * Scheme C Fusion Architecture:
 *   - Calm editorial narrative lead-ins + bidirectional source grounding (`sourcePassages` & `sourceAnchorIds`)
 *   - Bespoke Fixed-Stage (`840x460`) Interactive Micro-Sandboxes (`bespoke_sandbox`) with pure `renderConceptStage(params, t)`
 *   - Deterministic safe arithmetic evaluator (zero eval/Function) + honest epistemic stamps (`exact_formula` | `empirical_fit` | `conceptual_model`)
 *   - Content-adaptive low-saturation OKLCH theme worlds (`sage-pine` | `ochre-sandstone` | `slate-indigo` | `terracotta-copper`)
 */

export type ThemeWorld =
  | 'sage-pine'
  | 'ochre-sandstone'
  | 'slate-indigo'
  | 'terracotta-copper';

export type EpistemicMode =
  | 'exact_formula'
  | 'empirical_fit'
  | 'conceptual_model';

export type SourcePassage = {
  id: string; // e.g. "p1", "p2"
  label: string; // e.g. "§1 · 低秩分解核心公式"
  excerpt: string;
  highlightQuote?: string;
};

export type ThemeTokenPalette = {
  bgCanvas: string;
  bgSurfaceSoft: string;
  bgRecessed: string;
  inkPrimary: string;
  inkBody: string;
  inkMuted: string;
  borderHairline: string;
  themePrimary: string;
  themeSecondary: string;
  themeWash: string;
  themeGlow: string;
};

export const THEME_TOKEN_MAP: Record<ThemeWorld, ThemeTokenPalette> = {
  'sage-pine': {
    bgCanvas: '#faf9f5',
    bgSurfaceSoft: '#f5f0e8',
    bgRecessed: '#efe9de',
    inkPrimary: '#141413',
    inkBody: '#3d3d3a',
    inkMuted: '#6c6a64',
    borderHairline: 'rgba(20, 20, 19, 0.08)',
    themePrimary: '#2f6f62',
    themeSecondary: '#568265',
    themeWash: '#eaf3f0',
    themeGlow: 'rgba(68, 148, 130, 0.22)',
  },
  'ochre-sandstone': {
    bgCanvas: '#faf9f5',
    bgSurfaceSoft: '#f5f0e8',
    bgRecessed: '#efe9de',
    inkPrimary: '#141413',
    inkBody: '#3d3d3a',
    inkMuted: '#6c6a64',
    borderHairline: 'rgba(20, 20, 19, 0.08)',
    themePrimary: '#9c6328',
    themeSecondary: '#a98038',
    themeWash: '#f7efe4',
    themeGlow: 'rgba(196, 132, 58, 0.22)',
  },
  'slate-indigo': {
    bgCanvas: '#faf9f5',
    bgSurfaceSoft: '#f5f0e8',
    bgRecessed: '#efe9de',
    inkPrimary: '#141413',
    inkBody: '#3d3d3a',
    inkMuted: '#6c6a64',
    borderHairline: 'rgba(20, 20, 19, 0.08)',
    themePrimary: '#435a84',
    themeSecondary: '#58758e',
    themeWash: '#edf1f7',
    themeGlow: 'rgba(82, 114, 172, 0.20)',
  },
  'terracotta-copper': {
    bgCanvas: '#faf9f5',
    bgSurfaceSoft: '#f5f0e8',
    bgRecessed: '#efe9de',
    inkPrimary: '#141413',
    inkBody: '#3d3d3a',
    inkMuted: '#6c6a64',
    borderHairline: 'rgba(20, 20, 19, 0.08)',
    themePrimary: '#a4523b',
    themeSecondary: '#ad714b',
    themeWash: '#f8eeea',
    themeGlow: 'rgba(192, 98, 70, 0.22)',
  },
};

export type BlockProvenanceMeta = {
  narrativeLead?: string;
  epistemicMode?: EpistemicMode;
  epistemicNote?: string;
  sourceAnchorIds?: string[];
};

export type SimulatorParam = {
  id: string;
  label: string;
  unit?: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  description?: string;
};

export type SimulatorOutput = {
  id: string;
  label: string;
  unit?: string;
  formula: string;
  precision?: number;
  highlight?: boolean;
  interpretation?: string;
};

export type SimulatorChartSeries = {
  label: string;
  formula: string;
  color?: string;
};

export type BespokeSandboxBlockData = BlockProvenanceMeta & {
  id: string;
  type: 'bespoke_sandbox';
  title: string;
  subtitle: string;
  intuition?: string;
  epistemicMode: EpistemicMode;
  params: SimulatorParam[];
  outputs?: SimulatorOutput[];
  /** Self-contained 840x460 SVG/Canvas markup + script defining window.renderConceptStage(params, t) */
  sandboxHtml: string;
  takeaway: string;
};

export type SimulatorBlockData = BlockProvenanceMeta & {
  id: string;
  type: 'simulator';
  title: string;
  subtitle: string;
  intuition: string;
  params: SimulatorParam[];
  outputs: SimulatorOutput[];
  sweepParamId: string;
  chartType: 'bar' | 'line';
  chartYLabel: string;
  chartSeries: SimulatorChartSeries[];
  takeaway: string;
};

export type FlowStep = {
  id: string;
  badge: string;
  title: string;
  summary: string;
  detail: string;
  inputExample?: string;
  outputExample?: string;
  metricTag?: string;
  sourceAnchorId?: string;
};

export type StepFlowBlockData = BlockProvenanceMeta & {
  id: string;
  type: 'step_flow';
  title: string;
  subtitle: string;
  steps: FlowStep[];
};

export type CompareDimension = {
  key: string;
  label: string;
};

export type CompareOption = {
  id: string;
  name: string;
  tagline: string;
  recommended?: boolean;
  scores?: Record<string, number>; // 1..5 score when factualOnly is false
  notes: Record<string, string>; // concise evidence per dimension key
};

export type CompareMatrixBlockData = BlockProvenanceMeta & {
  id: string;
  type: 'compare_matrix';
  title: string;
  subtitle: string;
  /** When true, renders factual qualitative comparison without fabricated 1-5 star ratings */
  factualOnly?: boolean;
  dimensions: CompareDimension[];
  options: CompareOption[];
};

export type DeepDiveCard = {
  id: string;
  tag: string;
  title: string;
  oneLiner: string;
  deepExplanation: string;
  formulaOrCode?: string;
  sourceQuote?: string;
  sourceAnchorId?: string;
};

export type DeepDiveCardsBlockData = BlockProvenanceMeta & {
  id: string;
  type: 'deep_dive_cards';
  title: string;
  subtitle: string;
  cards: DeepDiveCard[];
};

export type QuizQuestion = {
  id: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  sourceAnchorId?: string;
};

export type QuizBlockData = BlockProvenanceMeta & {
  id: string;
  type: 'quiz';
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
};

export type InteractiveBlock =
  | BespokeSandboxBlockData
  | SimulatorBlockData
  | StepFlowBlockData
  | CompareMatrixBlockData
  | DeepDiveCardsBlockData
  | QuizBlockData;

export type CompilerTraceStage = {
  stage: 'planner' | 'compiler' | 'validator' | 'probe' | 'autofix';
  status: 'passed' | 'repaired' | 'skipped';
  durationMs: number;
  detail: string;
  issuesCaught?: string[];
};

export type InteractiveExplainerDoc = {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  themeWorld?: ThemeWorld;
  readingMinutes: number;
  tldr: string[];
  sourceSummary: string;
  sourcePassages?: SourcePassage[];
  blocks: InteractiveBlock[];
  compilerTrace: {
    model: string;
    totalDurationMs: number;
    autoFixRounds: number;
    validationPassed: boolean;
    stages: CompilerTraceStage[];
  };
};

export function resolveDocTheme(doc: Pick<InteractiveExplainerDoc, 'themeWorld' | 'category'>): ThemeWorld {
  if (doc.themeWorld && doc.themeWorld in THEME_TOKEN_MAP) {
    return doc.themeWorld;
  }
  const cat = (doc.category || '').toLowerCase();
  if (cat.includes('推荐') || cat.includes('产品') || cat.includes('策略') || cat.includes('经济')) {
    return 'ochre-sandstone';
  }
  if (cat.includes('评测') || cat.includes('eval') || cat.includes('信号') || cat.includes('硬件')) {
    return 'terracotta-copper';
  }
  if (cat.includes('架构') || cat.includes('agent') || cat.includes('系统') || cat.includes('工程')) {
    return 'slate-indigo';
  }
  return 'sage-pine';
}

export function deriveSourcePassagesFromText(rawText: string): SourcePassage[] {
  const chunks = rawText
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length >= 16);

  if (chunks.length === 0) {
    return rawText.trim()
      ? [{ id: 'p1', label: '§1 · 原文核心摘录', excerpt: rawText.trim().slice(0, 400) }]
      : [];
  }

  return chunks.slice(0, 6).map((excerpt, idx) => ({
    id: `p${idx + 1}`,
    label: `§${idx + 1} · 原文段落 ${idx + 1}`,
    excerpt,
  }));
}

// ============================================================================
// Safe Deterministic Arithmetic Formula Evaluator (No eval / Function!)
// Supports: +, -, *, /, %, ^, parentheses, numbers, identifiers, and safe math
// functions: min, max, abs, round, sqrt, log, exp, clamp, pow, ifelse
// ============================================================================

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string }
  | { type: 'paren'; value: '(' | ')' }
  | { type: 'comma' };

const ALLOWED_FUNCS: Record<string, (...args: number[]) => number> = {
  min: (...a) => Math.min(...a),
  max: (...a) => Math.max(...a),
  abs: (x) => Math.abs(x),
  sqrt: (x) => Math.sqrt(Math.max(0, x)),
  log: (x) => Math.log(Math.max(1e-9, x)),
  ln: (x) => Math.log(Math.max(1e-9, x)),
  exp: (x) => Math.exp(Math.min(20, x)),
  sin: (x) => Math.sin(x),
  cos: (x) => Math.cos(x),
  floor: (x) => Math.floor(x),
  ceil: (x) => Math.ceil(x),
  pow: (a, b) => Math.pow(a, b),
  clamp: (x, lo, hi) => Math.min(hi, Math.max(lo, x)),
  round: (x, digits = 0) => {
    const f = Math.pow(10, digits);
    return Math.round(x * f) / f;
  },
  ifelse: (cond, tVal, fVal) => (cond > 0 ? tVal : fVal),
};

function tokenizeFormula(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        numStr += expr[i++];
      }
      const val = Number(numStr);
      if (Number.isNaN(val)) {
        throw new Error(`Invalid number literal "${numStr}"`);
      }
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) {
        id += expr[i++];
      }
      tokens.push({ type: 'id', value: id });
      continue;
    }
    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i++;
      continue;
    }
    if ('+-*/%^><=!'.includes(ch)) {
      if ((ch === '>' || ch === '<' || ch === '=' || ch === '!') && expr[i + 1] === '=') {
        tokens.push({ type: 'op', value: ch + '=' });
        i += 2;
      } else {
        tokens.push({ type: 'op', value: ch });
        i += 1;
      }
      continue;
    }
    throw new Error(`Disallowed character "${ch}" in formula "${expr}"`);
  }
  return tokens;
}

export function evaluateSafeFormula(expr: string, vars: Record<string, number>): number {
  const cleanedExpr = expr.replace(/\bMath\./g, '');
  const tokens = tokenizeFormula(cleanedExpr);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseComparison(): number {
    let left = parseAddSub();
    while (peek()?.type === 'op' && ['>', '<', '>=', '<=', '==', '!='].includes((peek() as { value: string }).value)) {
      const op = (consume() as { value: string }).value;
      const right = parseAddSub();
      if (op === '>') left = left > right ? 1 : 0;
      else if (op === '<') left = left < right ? 1 : 0;
      else if (op === '>=') left = left >= right ? 1 : 0;
      else if (op === '<=') left = left <= right ? 1 : 0;
      else if (op === '==') left = Math.abs(left - right) < 1e-9 ? 1 : 0;
      else if (op === '!=') left = Math.abs(left - right) >= 1e-9 ? 1 : 0;
    }
    return left;
  }

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (peek()?.type === 'op' && ((peek() as { value: string }).value === '+' || (peek() as { value: string }).value === '-')) {
      const op = (consume() as { value: string }).value;
      const right = parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parsePower();
    while (peek()?.type === 'op' && ['*', '/', '%'].includes((peek() as { value: string }).value)) {
      const op = (consume() as { value: string }).value;
      const right = parsePower();
      if (op === '*') left *= right;
      else if (op === '/') left = Math.abs(right) < 1e-12 ? 0 : left / right;
      else left = Math.abs(right) < 1e-12 ? 0 : left % right;
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === 'op' && (peek() as { value: string }).value === '^') {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && ((peek() as { value: string }).value === '-' || (peek() as { value: string }).value === '+')) {
      const op = (consume() as { value: string }).value;
      const v = parseUnary();
      return op === '-' ? -v : v;
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error(`Unexpected end of formula "${expr}"`);

    if (tok.type === 'num') {
      consume();
      return tok.value;
    }

    if (tok.type === 'paren' && tok.value === '(') {
      consume();
      const val = parseComparison();
      const close = consume();
      if (!close || close.type !== 'paren' || close.value !== ')') {
        throw new Error(`Unclosed parenthesis in formula "${expr}"`);
      }
      return val;
    }

    if (tok.type === 'id') {
      consume();
      if (peek()?.type === 'paren' && (peek() as { value: string }).value === '(') {
        consume(); // '('
        const fn = ALLOWED_FUNCS[tok.value];
        if (!fn) {
          throw new Error(`Unknown function "${tok.value}" in formula "${expr}"`);
        }
        const args: number[] = [];
        if (!(peek()?.type === 'paren' && (peek() as { value: string }).value === ')')) {
          args.push(parseComparison());
          while (peek()?.type === 'comma') {
            consume();
            args.push(parseComparison());
          }
        }
        const close = consume();
        if (!close || close.type !== 'paren' || close.value !== ')') {
          throw new Error(`Missing closing ")" for function "${tok.value}"`);
        }
        return fn(...args);
      }

      if (tok.value === 'PI') return Math.PI;
      if (tok.value === 'E') return Math.E;
      if (!(tok.value in vars)) {
        throw new Error(`Undefined parameter "${tok.value}" referenced in formula "${expr}"`);
      }
      return vars[tok.value];
    }

    throw new Error(`Unexpected token in formula "${expr}"`);
  }

  const result = parseComparison();
  if (pos < tokens.length) {
    throw new Error(`Unexpected trailing tokens in formula "${expr}"`);
  }
  if (!Number.isFinite(result)) {
    throw new Error(`Formula "${expr}" evaluated to non-finite value`);
  }
  return result;
}

// ============================================================================
// Deterministic Semantic Validator (Drives the Compiler Auto-Fix Loop!)
// ============================================================================

export type ValidationResult = {
  valid: boolean;
  errors: string[];
};

const VALID_EPISTEMIC_MODES: EpistemicMode[] = [
  'exact_formula',
  'empirical_fit',
  'conceptual_model',
];

const BANNED_SANDBOX_COLORS = ['#2563eb', '#0f172a', '#ff0000', '#00ff00', '#0000ff'];

export function validateExplainerDoc(doc: unknown): ValidationResult {
  const errors: string[] = [];
  if (!doc || typeof doc !== 'object') {
    return { valid: false, errors: ['Document root must be a JSON object.'] };
  }

  const d = doc as Partial<InteractiveExplainerDoc>;
  if (!d.title?.trim()) errors.push('Missing non-empty "title".');
  if (!d.subtitle?.trim()) errors.push('Missing non-empty "subtitle".');
  if (!Array.isArray(d.tldr) || d.tldr.length < 2) {
    errors.push('"tldr" must contain at least 2 key takeaway bullets.');
  }
  if (!Array.isArray(d.blocks) || d.blocks.length < 2) {
    errors.push('"blocks" must contain at least 2 interactive blocks.');
    return { valid: false, errors };
  }

  const passageIds = new Set(
    Array.isArray(d.sourcePassages) ? d.sourcePassages.map((p) => p.id) : [],
  );

  let hasInteractiveWidget = false;

  d.blocks.forEach((block, idx) => {
    const prefix = `blocks[${idx}] (${(block as { type?: string })?.type || 'unknown'})`;
    if (!block || typeof block !== 'object') {
      errors.push(`${prefix}: block must be an object.`);
      return;
    }

    if (
      passageIds.size > 0 &&
      Array.isArray(block.sourceAnchorIds) &&
      block.sourceAnchorIds.length > 0
    ) {
      for (const aid of block.sourceAnchorIds) {
        if (!passageIds.has(aid)) {
          errors.push(
            `${prefix}: sourceAnchorId "${aid}" not found in document sourcePassages (${Array.from(passageIds).join(', ')}).`,
          );
        }
      }
    }

    switch (block.type) {
      case 'bespoke_sandbox': {
        hasInteractiveWidget = true;
        if (!VALID_EPISTEMIC_MODES.includes(block.epistemicMode)) {
          errors.push(
            `${prefix}: bespoke_sandbox requires valid epistemicMode (${VALID_EPISTEMIC_MODES.join(' | ')}).`,
          );
        }
        if (!Array.isArray(block.params) || block.params.length === 0) {
          errors.push(`${prefix}: bespoke_sandbox requires at least 1 parameter control.`);
        } else {
          const env: Record<string, number> = {};
          for (const p of block.params) {
            if (!p.id || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(p.id)) {
              errors.push(`${prefix}: invalid param id "${p.id}". Must be a valid identifier.`);
            }
            if (typeof p.min !== 'number' || typeof p.max !== 'number' || p.min >= p.max) {
              errors.push(`${prefix}: param "${p.id}" must have numeric min < max.`);
            }
            if (typeof p.step !== 'number' || p.step <= 0) {
              errors.push(`${prefix}: param "${p.id}" must have step > 0.`);
            }
            env[p.id] = typeof p.defaultValue === 'number' ? p.defaultValue : p.min;
          }
          if (Array.isArray(block.outputs)) {
            for (const out of block.outputs) {
              try {
                evaluateSafeFormula(out.formula, env);
              } catch (e) {
                errors.push(`${prefix} output "${out.id}": ${(e as Error).message}`);
              }
            }
          }
        }

        const html = (block.sandboxHtml || '').trim();
        const lowerHtml = html.toLowerCase();
        if (html.length < 120) {
          errors.push(`${prefix}: sandboxHtml is too short (must be >= 120 chars with an 840x460 visual).`);
        }
        if (!lowerHtml.includes('<svg') && !lowerHtml.includes('<canvas')) {
          errors.push(`${prefix}: sandboxHtml must contain an <svg> or <canvas> visual stage.`);
        }
        if (!html.includes('renderConceptStage')) {
          errors.push(`${prefix}: sandboxHtml must define window.renderConceptStage(params, t).`);
        }
        if (/Math\.random\s*\(/.test(html)) {
          errors.push(`${prefix}: sandboxHtml must be deterministic — Math.random() is forbidden inside render loops.`);
        }
        for (const banned of BANNED_SANDBOX_COLORS) {
          if (lowerHtml.includes(banned)) {
            errors.push(`${prefix}: sandboxHtml contains banned hardcoded color "${banned}". Use var(--theme-*) tokens.`);
          }
        }
        break;
      }

      case 'simulator': {
        hasInteractiveWidget = true;
        if (!Array.isArray(block.params) || block.params.length === 0) {
          errors.push(`${prefix}: simulator requires at least 1 parameter slider.`);
          break;
        }
        const env: Record<string, number> = {};
        for (const p of block.params) {
          if (!p.id || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(p.id)) {
            errors.push(`${prefix}: invalid param id "${p.id}". Must be a valid identifier.`);
          }
          if (typeof p.min !== 'number' || typeof p.max !== 'number' || p.min >= p.max) {
            errors.push(`${prefix}: param "${p.id}" must have numeric min < max.`);
          }
          if (typeof p.step !== 'number' || p.step <= 0) {
            errors.push(`${prefix}: param "${p.id}" must have step > 0.`);
          }
          env[p.id] = typeof p.defaultValue === 'number' ? p.defaultValue : p.min;
        }
        if (!block.sweepParamId || !(block.sweepParamId in env)) {
          errors.push(
            `${prefix}: sweepParamId "${block.sweepParamId}" must match one of params (${Object.keys(env).join(', ')}).`,
          );
        }
        if (!Array.isArray(block.outputs) || block.outputs.length === 0) {
          errors.push(`${prefix}: simulator requires at least 1 computed output.`);
        } else {
          for (const out of block.outputs) {
            try {
              evaluateSafeFormula(out.formula, env);
            } catch (e) {
              errors.push(`${prefix} output "${out.id}": ${(e as Error).message}`);
            }
          }
        }
        if (!Array.isArray(block.chartSeries) || block.chartSeries.length === 0) {
          errors.push(`${prefix}: simulator requires at least 1 chartSeries.`);
        } else {
          for (const s of block.chartSeries) {
            try {
              evaluateSafeFormula(s.formula, env);
            } catch (e) {
              errors.push(`${prefix} chartSeries "${s.label}": ${(e as Error).message}`);
            }
          }
        }
        break;
      }

      case 'step_flow': {
        hasInteractiveWidget = true;
        if (!Array.isArray(block.steps) || block.steps.length < 2) {
          errors.push(`${prefix}: step_flow requires at least 2 steps.`);
        } else {
          block.steps.forEach((s, sIdx) => {
            if (!s.title?.trim() || !s.summary?.trim()) {
              errors.push(`${prefix}.steps[${sIdx}]: title and summary are required.`);
            }
          });
        }
        break;
      }

      case 'compare_matrix': {
        hasInteractiveWidget = true;
        if (!Array.isArray(block.dimensions) || block.dimensions.length < 2) {
          errors.push(`${prefix}: compare_matrix requires at least 2 dimensions.`);
          break;
        }
        if (!Array.isArray(block.options) || block.options.length < 2) {
          errors.push(`${prefix}: compare_matrix requires at least 2 options.`);
          break;
        }
        const dimKeys = block.dimensions.map((dm) => dm.key);
        for (const opt of block.options) {
          for (const k of dimKeys) {
            if (block.factualOnly) {
              if (!opt.notes?.[k]?.trim()) {
                errors.push(`${prefix}: factualOnly option "${opt.name}" missing evidence note for dimension "${k}".`);
              }
            } else {
              const sc = opt.scores?.[k];
              if (typeof sc !== 'number' || sc < 1 || sc > 5) {
                errors.push(`${prefix}: option "${opt.name}" missing valid score (1..5) for dimension "${k}".`);
              }
            }
          }
        }
        break;
      }

      case 'deep_dive_cards': {
        if (!Array.isArray(block.cards) || block.cards.length < 2) {
          errors.push(`${prefix}: deep_dive_cards requires at least 2 cards.`);
        } else {
          block.cards.forEach((c, cIdx) => {
            if (!c.title?.trim() || !c.oneLiner?.trim() || !c.deepExplanation?.trim()) {
              errors.push(
                `${prefix}.cards[${cIdx}]: title, oneLiner, and deepExplanation are required.`,
              );
            }
          });
        }
        break;
      }

      case 'quiz': {
        hasInteractiveWidget = true;
        if (!Array.isArray(block.questions) || block.questions.length === 0) {
          errors.push(`${prefix}: quiz requires at least 1 question.`);
        } else {
          block.questions.forEach((q, qIdx) => {
            if (!q.question?.trim()) {
              errors.push(`${prefix}.questions[${qIdx}]: question text is required.`);
            }
            if (!q.explanation?.trim()) {
              errors.push(`${prefix}.questions[${qIdx}]: explanation is required.`);
            }
            if (!Array.isArray(q.choices) || q.choices.length < 2) {
              errors.push(`${prefix}.questions[${qIdx}]: must have at least 2 choices.`);
            } else if (q.correctIndex < 0 || q.correctIndex >= q.choices.length) {
              errors.push(`${prefix}.questions[${qIdx}]: correctIndex out of range.`);
            }
          });
        }
        break;
      }

      default:
        errors.push(`${prefix}: unsupported block type "${(block as { type?: string }).type}".`);
    }
  });

  if (!hasInteractiveWidget) {
    errors.push('Document must include at least one interactive block (bespoke_sandbox, simulator, step_flow, compare_matrix, or quiz).');
  }

  return { valid: errors.length === 0, errors };
}
