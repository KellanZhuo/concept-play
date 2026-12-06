import { beforeAll, describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { evaluateSafeFormula, validateExplainerDoc } from './dsl';
import { PRESET_DOCS } from '../presets';
import App from '../App';

beforeAll(() => {
  if (typeof globalThis.IntersectionObserver === 'undefined') {
    class MockIntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;
  }
});

describe('ConceptPlay 2.0 Safe Formula Evaluator, Sandbox Validator & Editorial UI', () => {
  it('evaluates arithmetic, power, comparison, and helper functions safely', () => {
    expect(evaluateSafeFormula('2 * d * r', { d: 64, r: 4 })).toBe(512);
    expect(evaluateSafeFormula('clamp(round((1 - 512 / 4160) * 100, 1), 0, 100)', {})).toBe(87.7);
    expect(evaluateSafeFormula('ifelse(fallback >= 1, 12, 7)', { fallback: 1 })).toBe(12);
    expect(evaluateSafeFormula('ifelse(fallback >= 1, 12, 7)', { fallback: 0 })).toBe(7);
  });

  it('rejects undefined variables and disallowed characters', () => {
    expect(() => evaluateSafeFormula('2 * unknown_var', { r: 4 })).toThrow(/Undefined parameter/);
    expect(() => evaluateSafeFormula('alert(1)', {})).toThrow(/Unknown function/);
    expect(() => evaluateSafeFormula('r; window', { r: 2 })).toThrow(/Disallowed character/);
  });

  it('validates all 3 built-in ConceptPlay 2.0 flagship presets (bespoke_sandbox + sourcePassages) with zero errors', () => {
    expect(PRESET_DOCS.length).toBe(3);
    for (const doc of PRESET_DOCS) {
      expect(doc.themeWorld).toBeTruthy();
      expect(doc.sourcePassages && doc.sourcePassages.length).toBeGreaterThanOrEqual(3);
      expect(doc.blocks[0].type).toBe('bespoke_sandbox');
      const res = validateExplainerDoc(doc);
      expect(res.errors).toEqual([]);
      expect(res.valid).toBe(true);
    }
  });

  it('catches broken formula closures, banned sandbox colors, Math.random(), and invalid sourceAnchorIds', () => {
    const broken = structuredClone(PRESET_DOCS[0]);
    if (broken.blocks[0].type === 'bespoke_sandbox') {
      broken.blocks[0].outputs![0].formula = '100 - typo_param * 2';
      broken.blocks[0].sandboxHtml += '/* #2563eb Math.random() */';
      broken.blocks[0].sourceAnchorIds = ['p999'];
    }
    const check = validateExplainerDoc(broken);
    expect(check.valid).toBe(false);
    expect(check.errors.some((e) => e.includes('typo_param'))).toBe(true);
    expect(check.errors.some((e) => e.includes('#2563eb'))).toBe(true);
    expect(check.errors.some((e) => e.includes('Math.random'))).toBe(true);
    expect(check.errors.some((e) => e.includes('p999'))).toBe(true);
  });

  it('renders ConceptPlay 2.0 App, toggles progressive TL;DR, opens Source Grounding Drawer, switches topics, and opens Inspector', () => {
    render(<App />);
    expect(screen.getAllByText(/LoRA 低秩微调/i).length).toBeGreaterThan(0);

    // Toggle progressive TL;DR disclosure
    const tldrBtn = screen.getByRole('button', { name: /展开 3 条核心导读/i });
    fireEvent.click(tldrBtn);
    expect(screen.getByText(/源材料：/i)).toBeTruthy();

    // Open Bidirectional Source Grounding Drawer via provenance anchor pill
    const anchorBtn = screen.getAllByRole('button', { name: /§1/i })[0];
    fireEvent.click(anchorBtn);
    expect(screen.getByRole('dialog', { name: /原文证据溯源对照/i })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /关闭原文对照/i }));

    // Switch to 3rd preset (PSNR vs CER metric mismatch)
    const presetButtons = screen.getAllByText(/PSNR vs CER 错配/i);
    fireEvent.click(presetButtons[0]);
    expect(screen.getByText(/字符笔画高频衰减与 PSNR–CER 背离实验台/i)).toBeTruthy();

    // Open Compiler X-Ray & Eval modal
    const inspectBtn = screen.getByRole('button', { name: /编译透视/i });
    fireEvent.click(inspectBtn);
    expect(screen.getByText(/20 篇文档 Eval 对比报告/i)).toBeTruthy();
  });
});
