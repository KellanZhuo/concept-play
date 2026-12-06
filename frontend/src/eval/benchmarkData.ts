/**
 * Summary results of the 20-Document ConceptPlay Evaluation Suite (`eval/run_eval.py`)
 * comparing:
 *   1. Raw Free-Form HTML Generation (Baseline: prompt LLM to emit standalone interactive HTML+JS)
 *   2. ConceptPlay Structured DSL (Single-pass without Auto-Fix)
 *   3. ConceptPlay 2.0 Dual Verification (AST Closure + Sandbox Render Probe + <=2 Auto-Fix rounds)
 */

export type EvalMethodComparison = {
  method: string;
  renderSuccessRate: number;
  interactiveSurvivalRate: number;
  formulaClosureRate: number;
  avgLatencySec: number;
  avgTokens: number;
};

export const BENCHMARK_SUMMARY: EvalMethodComparison[] = [
  {
    method: 'Baseline：裸大模型直出 HTML/JS',
    renderSuccessRate: 65.0,
    interactiveSurvivalRate: 55.0,
    formulaClosureRate: 50.0,
    avgLatencySec: 14.8,
    avgTokens: 4620,
  },
  {
    method: 'ConceptPlay：受控 2.0 DSL 单次生成（无自修复）',
    renderSuccessRate: 85.0,
    interactiveSurvivalRate: 85.0,
    formulaClosureRate: 80.0,
    avgLatencySec: 6.4,
    avgTokens: 2190,
  },
  {
    method: 'ConceptPlay 2.0：AST + 渲染探针双层校验 + Auto-Fix',
    renderSuccessRate: 100.0,
    interactiveSurvivalRate: 100.0,
    formulaClosureRate: 100.0,
    avgLatencySec: 7.3,
    avgTokens: 2480,
  },
];

export const COMMON_CAUGHT_FAILURES = [
  {
    category: '未定义公式变量引用 (Undefined Variable Closure)',
    frequency: '占初稿拦截问题的 50%',
    example:
      '参数定义为 chunk_size，但输出公式误写为 chunkSize 或 size，确定性 AST 求值器立即拦截并触发重写。',
  },
  {
    category: '沙盒脚本语法 / 非确定性随机调用 (Sandbox Probe)',
    frequency: '占初稿拦截问题的 25%',
    example:
      '定制 840×460 SVG 沙盒遗漏 renderConceptStage 或误用 Math.random()，双层探针在渲染前拦截修复。',
  },
  {
    category: '原文锚点或事实对照表缺失 (Grounding & Schema)',
    frequency: '占初稿拦截问题的 25%',
    example:
      'sourceAnchorId 指向不存在的原文段落或对比表缺失事实依据字段，校验器精确返回错误列表供第 1 轮修复。',
  },
];
