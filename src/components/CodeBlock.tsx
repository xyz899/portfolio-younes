import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';

type Kind = 'keyword' | 'type' | 'const' | 'call' | 'number' | 'comment' | 'string' | 'plain';

interface Token {
  text: string;
  kind: Kind;
}

const KEYWORDS = new Set([
  'struct',
  'enum',
  'contract',
  'is',
  'function',
  'public',
  'private',
  'internal',
  'external',
  'view',
  'pure',
  'returns',
  'return',
  'immutable',
  'memory',
  'if',
  'else',
  'revert',
  'ether',
  'pub',
  'fn',
  'let',
  'mut',
  'impl',
  'def',
  'import',
  'from',
  'with',
  'as',
  'for',
  'in',
]);
const TYPES = new Set(['uint256', 'bytes32', 'address', 'string', 'bool', 'i32', 'String', 'u64', 'usize']);

const PATTERN = /(\/\/.*$|#.*$)|("(?:[^"\\]|\\.)*")|(\b\d[\d_.]*\b)|([A-Za-z_]\w*)|(\s+)|([^\sA-Za-z_\d]+)/gm;

/** Colore un extrait de code : mots-clés, types, constantes, appels, nombres. */
function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  for (const match of code.matchAll(PATTERN)) {
    const [text, comment, quoted, number, word] = match;
    let kind: Kind = 'plain';
    if (comment) kind = 'comment';
    else if (quoted) kind = 'string';
    else if (number) kind = 'number';
    else if (word) {
      const next = code[(match.index ?? 0) + text.length];
      if (KEYWORDS.has(word)) kind = 'keyword';
      else if (TYPES.has(word)) kind = 'type';
      else if (/^[A-Z][A-Z0-9_]+$/.test(word)) kind = 'const';
      else if (next === '(') kind = 'call';
    }
    tokens.push({ text, kind });
  }
  return tokens;
}

interface Props {
  file: string;
  code: string;
}

/**
 * Un extrait de code, tiré d'un vrai dépôt.
 * Il se tape tout seul quand il arrive à l'écran, et s'incline sous la souris.
 */
export function CodeBlock({ file, code }: Props) {
  const [ref, inView] = useInView<HTMLElement>();
  const reduced = useReducedMotion();
  const tokens = useMemo(() => tokenize(code), [code]);
  const [shown, setShown] = useState(code.length);
  const [typing, setTyping] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!inView || reduced) {
      setShown(code.length);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const duration = Math.min(2600, 500 + code.length * 9);
    setTyping(true);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setShown(Math.floor(code.length * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else setTyping(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, code]);

  // Le panneau suit la souris : une légère inclinaison, rien de plus.
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== 'mouse' || !panel.current) return;
    const box = panel.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    panel.current.style.setProperty('--tilt-x', `${(-y * 5).toFixed(2)}deg`);
    panel.current.style.setProperty('--tilt-y', `${(x * 7).toFixed(2)}deg`);
    panel.current.style.setProperty('--light-x', `${((x + 0.5) * 100).toFixed(1)}%`);
    panel.current.style.setProperty('--light-y', `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const rest = () => {
    panel.current?.style.setProperty('--tilt-x', '0deg');
    panel.current?.style.setProperty('--tilt-y', '0deg');
  };

  let remaining = shown;
  const lines = code.split('\n').length;

  return (
    <figure className="code" ref={ref}>
      <div className="code-panel" ref={panel} onPointerMove={tilt} onPointerLeave={rest}>
        <figcaption className="code-file">{file}</figcaption>
        <div className="code-body" style={{ '--lines': lines } as CSSProperties}>
          <span className="code-lines" aria-hidden="true">
            {Array.from({ length: lines }, (_, index) => index + 1).join('\n')}
          </span>
          <pre className="code-text" tabIndex={0}>
            <code>
              {tokens.map((token, index) => {
                if (remaining <= 0) return null;
                const text = token.text.slice(0, remaining);
                remaining -= token.text.length;
                return token.kind === 'plain' ? (
                  text
                ) : (
                  <span key={index} className={`tok-${token.kind}`}>
                    {text}
                  </span>
                );
              })}
              {typing && <span className="code-caret" aria-hidden="true" />}
            </code>
          </pre>
        </div>
      </div>
    </figure>
  );
}
