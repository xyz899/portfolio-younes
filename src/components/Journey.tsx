import { useEffect, useRef, useState } from 'react';
import { journey, ui } from '../content';
import { useLanguage } from '../i18n';
import { SectionTitle } from './SectionTitle';

/** Le parcours, année par année. Le trait se remplit à mesure qu'on descend. */
export function Journey() {
  const { t } = useLanguage();
  const list = useRef<HTMLOListElement>(null);
  const [reached, setReached] = useState(journey.length);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const element = list.current;
      if (!element) return;
      const box = element.getBoundingClientRect();
      const line = window.innerHeight * 0.62;
      const progress = Math.min(1, Math.max(0, (line - box.top) / box.height));
      element.style.setProperty('--progress', progress.toFixed(4));
      let count = 0;
      for (const step of Array.from(element.children)) {
        if (step.getBoundingClientRect().top < line) count++;
      }
      setReached(count);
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
  }, []);

  return (
    <section className="section" id="parcours">
      <div className="wrap">
        <SectionTitle>{t(ui.journey.title)}</SectionTitle>

        <ol className="journey" ref={list}>
          {journey.map((step, index) => (
            <li className={index < reached ? 'step is-reached' : 'step'} key={index}>
              <div className="step-when">
                <span className="step-year">
                  {step.approximate && <span className="step-approx">≈ </span>}
                  {t(step.when)}
                </span>
                <span className="step-category">{t(step.category)}</span>
              </div>
              <div className="step-body">
                <h3 className="step-title">{t(step.title)}</h3>
                {step.place && <p className="step-place">{t(step.place)}</p>}
                {step.text && <p className="step-text">{t(step.text)}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
