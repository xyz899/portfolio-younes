import type { CSSProperties } from 'react';
import { profile, ui } from '../content';
import { useLanguage } from '../i18n';
import { useInView } from '../hooks/useInView';
import { CountUp } from './CountUp';
import { SectionTitle } from './SectionTitle';

export function Profile() {
  const { t } = useLanguage();
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <section className="section" id="profil">
      <div className="wrap">
        <SectionTitle>{t(ui.profile.title)}</SectionTitle>

        <div className={inView ? 'profile is-in' : 'profile'} ref={ref}>
          <div className="profile-text">
            {profile.paragraphs.map((paragraph, index) => (
              <p key={index} className={index === 0 ? 'lead enter' : 'enter'} style={{ '--i': index } as CSSProperties}>
                {t(paragraph)}
              </p>
            ))}
            <blockquote className="profile-quote enter" style={{ '--i': profile.paragraphs.length } as CSSProperties}>
              <p>{t(profile.quote)}</p>
            </blockquote>
          </div>

          <dl className="facts">
            {profile.facts.map((fact, index) => (
              <div className="fact enter" key={index} style={{ '--i': index + 1 } as CSSProperties}>
                <dt className="fact-label">{t(fact.label)}</dt>
                <dd className="fact-value">{fact.plain ? fact.value : <CountUp value={fact.value} />}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
