import type { CSSProperties } from 'react';
import { languages, projects, selfRatings, skillGroups, ui, type LanguageId } from '../content';
import { useLanguage } from '../i18n';
import { useInView } from '../hooks/useInView';
import { CountUp } from './CountUp';
import { SectionTitle } from './SectionTitle';

/** « a, b, c » devient « A, b, c. » */
function sentence(items: string[]): string {
  const joined = items.join(', ');
  return joined.charAt(0).toUpperCase() + joined.slice(1) + '.';
}

interface Props {
  /** Appelé quand on clique un langage : les projets sont filtrés sur ce langage. */
  onPickLanguage: (id: LanguageId) => void;
}

export function Skills({ onPickLanguage }: Props) {
  const { t } = useLanguage();
  const [chartRef, chartInView] = useInView<HTMLDivElement>();
  const [groupsRef, groupsInView] = useInView<HTMLDListElement>();

  // Le nombre de projets par langage est compté à partir de la liste des projets.
  const counts = languages
    .map((language) => ({ ...language, count: projects.filter((project) => project.languages.includes(language.id)).length }))
    .sort((a, b) => b.count - a.count);
  const max = Math.max(1, ...counts.map((language) => language.count));

  return (
    <section className="section" id="competences">
      <div className="wrap">
        <SectionTitle>{t(ui.skills.title)}</SectionTitle>

        <div className="skills">
          <div className={chartInView ? 'skills-charts is-in' : 'skills-charts'} ref={chartRef}>
            <h3 className="subtitle">{t(ui.skills.languages)}</h3>
            <ul className="bars">
              {counts.map((language, index) => (
                <li key={language.id}>
                  <button
                    type="button"
                    className="bar"
                    onClick={() => onPickLanguage(language.id)}
                    style={{ '--i': index, '--size': language.count / max } as CSSProperties}
                  >
                    <span className="bar-name">{language.name}</span>
                    <span className="bar-track" aria-hidden="true">
                      <span className="bar-fill" />
                    </span>
                    <span className="bar-count">
                      {language.count} {t(language.count > 1 ? ui.skills.projects : ui.skills.project)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="note">{t(ui.skills.languagesNote)}</p>

            <h3 className="subtitle">{t(ui.skills.ratings)}</h3>
            <ul className="meters">
              {selfRatings.map((rating, index) => (
                <li className="meter" key={index} style={{ '--i': index, '--size': rating.value / 100 } as CSSProperties}>
                  <span className="meter-label">{t(rating.label)}</span>
                  <span className="meter-value">
                    <CountUp value={rating.value} />
                  </span>
                  <span className="meter-track" aria-hidden="true">
                    <span className="meter-fill" />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <dl className={groupsInView ? 'skill-groups is-in' : 'skill-groups'} ref={groupsRef}>
            {skillGroups.map((group, index) => (
              <div className="skill-group enter" key={index} style={{ '--i': index } as CSSProperties}>
                <dt>{t(group.title)}</dt>
                <dd>{sentence(group.items.map((item) => t(item)))}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
