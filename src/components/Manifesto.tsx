import { useEffect, useRef, useState } from 'react';
import { mottos } from '../content';
import { useLanguage } from '../i18n';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Mes mots d'ordre, en très grand. Ils sont d'abord dessinés au trait ;
 * chaque mot se remplit à mesure qu'on fait défiler la page.
 */
export function Manifesto() {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const words = mottos.flatMap((motto, group) =>
    t(motto)
      .split(' ')
      .map((word) => ({ word, group })),
  );
  const [lit, setLit] = useState(0);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const element = ref.current;
      if (!element) return;
      const box = element.getBoundingClientRect();
      const view = window.innerHeight;
      // Le remplissage commence quand le bloc entre par le bas et finit quand il atteint le haut de l'écran.
      const progress = (view * 0.92 - box.top) / (view * 0.62 + box.height * 0.5);
      setLit(Math.max(0, Math.min(1, progress)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  const count = reduced ? words.length : Math.round(lit * words.length);

  return (
    <div className="manifesto" ref={ref}>
      <p className="wrap manifesto-text">
        {words.map((item, index) => {
          const last = index === words.length - 1 || words[index + 1].group !== item.group;
          return (
            <span key={index} className={index < count ? 'manifesto-word is-lit' : 'manifesto-word'}>
              {item.word}
              {last && index < words.length - 1 ? <span className="manifesto-mark" aria-hidden="true" /> : ' '}
            </span>
          );
        })}
      </p>
    </div>
  );
}
