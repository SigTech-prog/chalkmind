import { compile, type EvalFunction } from 'mathjs';
import katex from 'katex';

const compiledCache = new Map<string, EvalFunction | null>();

function normalizeExpr(expr: string): string {
  return expr
    .trim()
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');
}

export function compileMathExpr(expr: string): EvalFunction | null {
  const key = normalizeExpr(expr);
  if (compiledCache.has(key)) return compiledCache.get(key) || null;
  try {
    const fn = compile(key);
    compiledCache.set(key, fn);
    return fn;
  } catch {
    compiledCache.set(key, null);
    return null;
  }
}

export function evalMathExpr(expr: string, x: number): number | null {
  const fn = compileMathExpr(expr);
  if (!fn) return null;
  try {
    const val = fn.evaluate({ x, e: Math.E, pi: Math.PI });
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    return null;
  } catch {
    return null;
  }
}

export function numericDerivative(expr: string, x: number): number | null {
  const h = 1e-4;
  const y1 = evalMathExpr(expr, x - h);
  const y2 = evalMathExpr(expr, x + h);
  if (y1 === null || y2 === null) return null;
  return (y2 - y1) / (2 * h);
}

export function renderLatexToHtml(latex: string, displayMode = true): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return latex;
  }
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Renders text that may contain inline $math$ expressions cleanly to HTML.
 */
export function renderMixedTextToHtml(text: string): string {
  if (!text) return '';
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+\$)/g);
  return parts
    .map((part) => {
      if (part.startsWith('$$') && part.endsWith('$$')) {
        return renderLatexToHtml(part.slice(2, -2), true);
      }
      if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        return renderLatexToHtml(part.slice(1, -1), false);
      }
      return escapeHtml(part).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    })
    .join('');
}
