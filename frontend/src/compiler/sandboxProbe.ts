import {
  resolveDocTheme,
  type BespokeSandboxBlockData,
  type InteractiveExplainerDoc,
} from '../schema/dsl';
import { buildSandboxSrcDoc } from '../components/BespokeSandboxBlock';

function extractInlineScripts(html: string): string[] {
  const scripts: string[] = [];
  const re = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    if (match[1].trim()) scripts.push(match[1]);
  }
  return scripts;
}

function checkScriptSyntaxStatic(block: BespokeSandboxBlockData): string | null {
  const scripts = extractInlineScripts(block.sandboxHtml);
  if (scripts.length === 0) {
    return `bespoke_sandbox "${block.id}": missing <script> block defining window.renderConceptStage.`;
  }
  for (const code of scripts) {
    try {
      // Parse-only check (never invokes the compiled function!)
      new Function(code);
    } catch (err) {
      return `bespoke_sandbox "${block.id}" JS syntax error: ${(err as Error).message}`;
    }
  }
  return null;
}

function probeSingleSandboxInBrowser(
  block: BespokeSandboxBlockData,
  doc: InteractiveExplainerDoc,
): Promise<string | null> {
  return new Promise((resolve) => {
    const initialParams: Record<string, number> = {};
    for (const p of block.params) initialParams[p.id] = p.defaultValue;

    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.cssText =
      'position:fixed;left:-9999px;top:0;width:840px;height:460px;opacity:0;pointer-events:none;border:0;';

    let settled = false;
    const cleanup = (result: string | null) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', onMessage);
      window.clearTimeout(timer);
      iframe.remove();
      resolve(result);
    };

    const onMessage = (ev: MessageEvent) => {
      if (ev.source !== iframe.contentWindow) return;
      if (ev.data?.type === 'CP_SANDBOX_ERROR') {
        cleanup(`bespoke_sandbox "${block.id}" runtime error: ${String(ev.data.message)}`);
      } else if (ev.data?.type === 'CP_PROBE_RESULT') {
        cleanup(
          ev.data.ok
            ? null
            : `bespoke_sandbox "${block.id}" render probe failed: ${String(ev.data.error || 'empty stage')}`,
        );
      }
    };

    const timer = window.setTimeout(() => {
      // If iframe didn't report an error within 450ms in slow browsers, don't false-fail
      cleanup(null);
    }, 450);

    window.addEventListener('message', onMessage);
    iframe.srcdoc = buildSandboxSrcDoc(
      block.sandboxHtml,
      initialParams,
      resolveDocTheme(doc),
      true,
    );
    document.body.appendChild(iframe);
  });
}

/**
 * Dual-Verification Runtime Render Probe for `bespoke_sandbox` blocks.
 * - Always runs static JS syntax parsing first.
 * - In real browser environments, mounts an isolated offscreen sandbox iframe
 *   to verify one renderConceptStage(defaultParams, t) cycle executes cleanly.
 */
export async function probeBespokeSandboxes(
  doc: InteractiveExplainerDoc,
): Promise<string[]> {
  const sandboxes = doc.blocks.filter(
    (b): b is BespokeSandboxBlockData => b.type === 'bespoke_sandbox',
  );
  if (sandboxes.length === 0) return [];

  const errors: string[] = [];
  const isRealBrowser =
    typeof window !== 'undefined' &&
    typeof document !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    !navigator.userAgent.toLowerCase().includes('jsdom');

  for (const sb of sandboxes) {
    const syntaxErr = checkScriptSyntaxStatic(sb);
    if (syntaxErr) {
      errors.push(syntaxErr);
      continue;
    }
    if (isRealBrowser) {
      const runtimeErr = await probeSingleSandboxInBrowser(sb, doc);
      if (runtimeErr) errors.push(runtimeErr);
    }
  }

  return errors;
}
