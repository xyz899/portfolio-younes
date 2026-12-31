import { medicine, ui } from '../content';
import { useLanguage } from '../i18n';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { HeartBeat } from './HeartBeat';
import { Mitochondrion } from './Mitochondrion';
import { SectionTitle } from './SectionTitle';
import { Willis } from './Willis';

/** Ce que j'étudie aujourd'hui : la médecine, avec trois mécanismes animés. */
export function Medicine() {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  // Chaque animation ne tourne que lorsqu'elle est à l'écran.
  const [heart, heartSeen] = useInView<HTMLElement>({ once: false, margin: '0px' });
  const [willis, willisSeen] = useInView<HTMLElement>({ once: false, margin: '0px' });
  const [mito, mitoSeen] = useInView<HTMLElement>({ once: false, margin: '0px' });

  return (
    <section className="section section-medicine" id="medecine">
      <div className="wrap">
        <SectionTitle>{t(ui.medicine.title)}</SectionTitle>
        <div className="medicine-intro">
          <p className="lead">{t(medicine.lead)}</p>
          <p>{t(medicine.text)}</p>
        </div>

        <div className="medicine-pair">
          <article className="study" ref={heart}>
            <h3 className="subtitle">{t(medicine.heart.title)}</h3>
            <p className="study-text">{t(medicine.heart.text)}</p>
            <HeartBeat running={heartSeen && !reduced} />
          </article>

          <article className="study" ref={willis}>
            <h3 className="subtitle">{t(medicine.willis.title)}</h3>
            <p className="study-text">{t(medicine.willis.text)}</p>
            <Willis running={willisSeen && !reduced} />
          </article>
        </div>

        <article className="study study-wide" ref={mito}>
          <h3 className="subtitle">{t(medicine.mitochondrion.title)}</h3>
          <p className="study-text">{t(medicine.mitochondrion.text)}</p>
          <Mitochondrion running={mitoSeen && !reduced} />
        </article>

        <p className="note medicine-note">{t(medicine.note)}</p>
      </div>
    </section>
  );
}
