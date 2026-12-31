import { useEffect, useState, type CSSProperties } from 'react';
import { offChain, ui } from '../content';
import { useLanguage } from '../i18n';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';

const QUOTES = offChain.stoicism.quotes;
/** Temps d'affichage d'une citation, en millisecondes. */
const HOLD = 9000;

/** Les citations stoïciennes : les mots arrivent un à un, puis la citation suivante prend la place. */
export function Stoic() {
  const { lang, t } = useLanguage();
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, margin: '0px' });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!inView || paused || reduced) return;
    const timer = window.setTimeout(() => setIndex((value) => (value + 1) % QUOTES.length), HOLD);
    return () => window.clearTimeout(timer);
  }, [inView, paused, reduced, index]);

  const quote = QUOTES[index];
  const words = t(quote.text).split(' ');
  const step = (delta: number) => setIndex((value) => (value + delta + QUOTES.length) % QUOTES.length);

  return (
    <div
      className="stoic"
      ref={ref}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <h3 className="subtitle">{t(offChain.stoicism.title)}</h3>

      {/* La clé change avec la citation et la langue : les mots rejouent leur entrée. */}
      <figure className="stoic-quote" key={`${index}-${lang}`}>
        <blockquote>
          <p className="stoic-text" aria-label={t(quote.text)}>
            {words.map((word, position) => (
              <span key={position} className="stoic-word" style={{ '--i': position } as CSSProperties} aria-hidden="true">
                {word}{' '}
              </span>
            ))}
          </p>
          {quote.original && (
            <p className="stoic-original" lang="la">
              {quote.original}
            </p>
          )}
        </blockquote>
        <figcaption className="stoic-source">{t(quote.source)}</figcaption>
      </figure>

      <div className="stoic-nav">
        <button
          type="button"
          className="icon-button"
          onClick={() => step(-1)}
          aria-label={t(ui.offChain.previousQuote)}
          title={t(ui.offChain.previousQuote)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <span className="stoic-position" aria-hidden="true">
          {index + 1} / {QUOTES.length}
        </span>
        <button
          type="button"
          className="icon-button"
          onClick={() => step(1)}
          aria-label={t(ui.offChain.nextQuote)}
          title={t(ui.offChain.nextQuote)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
