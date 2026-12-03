import type { ReactNode } from 'react';

interface SpanFrame {
  className: string;
  offset: number;
  children: ReactNode[];
}

const openingSpan = /^<span class="([A-Za-z_][A-Za-z\d_-]*(?: [A-Za-z_][A-Za-z\d_-]*)*)">/;
const escapedCharacters: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#x27;': "'",
  '&#39;': "'",
  '&apos;': "'",
};

function decodeText(text: string): string {
  return text.replace(/&(?:amp|lt|gt|quot|apos|#x27|#39);/g, (entity) => escapedCharacters[entity]);
}

/** Render logical lines while retaining the highlighter's nested syntax scopes. */
export function highlightedCodeNodes(markup: string): ReactNode {
  const lines: ReactNode[] = [];
  const stack: SpanFrame[] = [];
  let lineNodes: ReactNode[] = [];
  let offset = 0;

  function flushSpan(depth: number) {
    const frame = stack[depth];
    const parentNodes = stack[depth - 1]?.children ?? lineNodes;
    parentNodes.push(
      <span key={frame.offset} className={frame.className}>
        {frame.children}
      </span>,
    );
    frame.children = [];
  }

  function finishLine(ending: string) {
    // A token can continue on the next line, e.g. a triple-quoted Python string.
    for (let depth = stack.length - 1; depth >= 0; depth--) flushSpan(depth);
    const number = lines.length + 1;
    lines.push(
      <span className="code-line" data-line={number} key={number}>
        {lineNodes}
        {ending}
      </span>,
    );
    lineNodes = [];
  }

  while (offset < markup.length) {
    if (markup.startsWith('</span>', offset)) {
      if (!stack.length) throw new TypeError('Unexpected closing syntax-highlight span.');
      flushSpan(stack.length - 1);
      stack.pop();
      offset += '</span>'.length;
    } else if (markup[offset] === '<') {
      const span = openingSpan.exec(markup.slice(offset));
      if (!span) throw new TypeError('Only spans with syntax-highlight classes are supported.');
      stack.push({ className: span[1], offset, children: [] });
      offset += span[0].length;
    } else {
      const nextTag = markup.indexOf('<', offset);
      const end = nextTag === -1 ? markup.length : nextTag;
      const segments = decodeText(markup.slice(offset, end)).split('\n');
      for (const [index, segment] of segments.entries()) {
        if (index > 0) finishLine('\n');
        if (segment) (stack.at(-1)?.children ?? lineNodes).push(segment);
      }
      offset = end;
    }
  }

  if (stack.length) throw new TypeError('Unclosed syntax-highlight span.');
  finishLine('');
  return lines;
}
