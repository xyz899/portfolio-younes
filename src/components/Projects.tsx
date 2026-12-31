import type { CSSProperties } from 'react';
import { languages, projects, studiedRepos, ui, type LanguageId, type Project } from '../content';
import { useLanguage } from '../i18n';
import { useInView } from '../hooks/useInView';
import { CodeBlock } from './CodeBlock';
import { SectionTitle } from './SectionTitle';

export type ProjectFilter = LanguageId | 'all';

interface Props {
  filter: ProjectFilter;
  onFilter: (filter: ProjectFilter) => void;
}

const languageName = (id: LanguageId) => languages.find((language) => language.id === id)?.name ?? id;

/** Une grande fiche : description à gauche, extrait de code à droite. */
function Featured({ project, index }: { project: Project; index: number }) {
  const { t } = useLanguage();
  const [ref, inView] = useInView<HTMLElement>();

  return (
    <article className={inView ? 'project is-in' : 'project'} ref={ref} style={{ '--i': index % 2 } as CSSProperties}>
      <div className="project-text">
        <p className="project-meta">
          <span>{project.period}</span>
          <span>{project.languages.map(languageName).join(' + ')}</span>
          {project.status === 'wip' && <span className="project-wip">{t(ui.projects.wip)}</span>}
        </p>
        <h3 className="project-name">{project.name}</h3>
        <p className="project-summary">{t(project.summary)}</p>
        {project.details && <p className="project-details">{t(project.details)}</p>}
        {project.stack.length > 0 && <p className="project-stack">{project.stack.join(', ')}</p>}
        <ul className="project-links">
          <li>
            <a href={project.repo} target="_blank" rel="noreferrer">
              {t(ui.projects.code)}
            </a>
          </li>
          {project.links?.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer">
                {t(link.label)}
              </a>
            </li>
          ))}
        </ul>
      </div>
      {project.code && <CodeBlock file={project.code.file} code={project.code.text} />}
    </article>
  );
}

export function Projects({ filter, onFilter }: Props) {
  const { lang, t } = useLanguage();
  const [listRef, listInView] = useInView<HTMLDivElement>();

  const visible = projects.filter((project) => filter === 'all' || project.languages.includes(filter));
  const featured = visible.filter((project) => project.featured);
  const others = visible.filter((project) => !project.featured);
  const count = (id: LanguageId) => projects.filter((project) => project.languages.includes(id)).length;

  return (
    <section className="section" id="projets">
      <div className="wrap">
        <SectionTitle>{t(ui.projects.title)}</SectionTitle>

        <div className="filters" role="group" aria-label={t(ui.projects.filter)}>
          <button
            type="button"
            className={filter === 'all' ? 'filter is-on' : 'filter'}
            aria-pressed={filter === 'all'}
            onClick={() => onFilter('all')}
          >
            {t(ui.projects.all)} <span className="filter-count">{projects.length}</span>
          </button>
          {languages.map((language) => (
            <button
              type="button"
              key={language.id}
              className={filter === language.id ? 'filter is-on' : 'filter'}
              aria-pressed={filter === language.id}
              onClick={() => onFilter(language.id)}
            >
              {language.name} <span className="filter-count">{count(language.id)}</span>
            </button>
          ))}
        </div>

        {/* La clé change avec le filtre : la liste se réinstalle avec un petit mouvement. */}
        <div className="projects" key={filter}>
          {featured.map((project, index) => (
            <Featured project={project} index={index} key={project.id} />
          ))}

          {others.length > 0 && (
            <div className={listInView ? 'more is-in' : 'more'} ref={listRef}>
              {featured.length > 0 && <h3 className="subtitle">{t(ui.projects.others)}</h3>}
              <ul className="more-list">
                {others.map((project, index) => (
                  <li key={project.id} className="more-item enter" style={{ '--i': index } as CSSProperties}>
                    <a className="more-link" href={project.repo} target="_blank" rel="noreferrer">
                      <span className="more-name">{project.name}</span>
                      <span className="more-summary">{t(project.summary)}</span>
                      <span className="more-meta">
                        {[
                          project.languages.map(languageName).join(' + '),
                          project.status === 'wip' ? t(ui.projects.wip).toLowerCase() : '',
                          project.stars ? `${project.stars} ${t(ui.projects.star)}` : '',
                          project.forks ? `${project.forks} ${t(ui.projects.fork)}` : '',
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                      <span className="more-year">{project.period}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {visible.length === 0 && <p className="note">{t(ui.projects.empty)}</p>}
        </div>

        <p className="studied">
          {t(ui.projects.studied)}
          {lang === 'fr' ? '\u00a0: ' : ': '}
          {studiedRepos.map((repo, index) => (
            <span key={repo.url}>
              {index > 0 && ', '}
              <a href={repo.url} target="_blank" rel="noreferrer">
                {repo.name}
              </a>
            </span>
          ))}
          .
        </p>
      </div>
    </section>
  );
}
