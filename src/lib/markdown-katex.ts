import katex from 'katex';
import { defineHastPlugin, htmlToHast, type HastNode } from 'satteri';

type HastElement = Extract<HastNode, { type: 'element' }>;

const MATH_INLINE = 'math-inline';
const MATH_DISPLAY = 'math-display';

function classNames(node: HastElement): string[] {
  const value = node.properties?.className;
  if (!Array.isArray(value)) return [];
  return value.map(String);
}

function renderMath(tex: string, displayMode: boolean): HastElement {
  const html = katex.renderToString(tex, {
    displayMode,
    throwOnError: true,
    strict: 'warn',
    output: 'htmlAndMathml',
    trust: false,
  });
  const tree = htmlToHast(html, { fragment: true });
  if (tree.type !== 'root') {
    throw new Error('KaTeX produced an unexpected HAST tree.');
  }
  const node = tree.children[0];
  if (node?.type !== 'element') {
    throw new Error('KaTeX produced an unexpected HAST tree.');
  }
  return node;
}

/**
 * Sätteri emits math as `<code class="language-math math-inline">` and
 * `<pre><code class="language-math math-display">`. Replace both with
 * KaTeX output at build time, so no math JavaScript ships to the browser.
 */
export const markdownKatex = defineHastPlugin({
  name: 'arki-katex',
  element: [
    {
      filter: ['pre'],
      visit(node, ctx) {
        const code = node.children.find(
          (child): child is HastElement =>
            child.type === 'element' && child.tagName === 'code',
        );
        if (!code || !classNames(code).includes(MATH_DISPLAY)) return;
        return renderMath(ctx.textContent(code), true);
      },
    },
    {
      filter: ['code'],
      visit(node, ctx) {
        if (!classNames(node).includes(MATH_INLINE)) return;
        return renderMath(ctx.textContent(node), false);
      },
    },
  ],
});
