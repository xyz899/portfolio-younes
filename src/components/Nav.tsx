import { useEffect, useRef, useState } from 'react';
import { identity, ui } from '../content';
import { useLanguage } from '../i18n';
import { useTheme } from '../hooks/useTheme';

const LINKS = [
  { id: 'profil', label: ui.nav.profile },
  { id: 'medecine', label: ui.nav.medicine },
  { id: 'competences', label: ui.nav.skills },
  { id: 'projets', label: ui.nav.projects },
  { id: 'parcours', label: ui.nav.journey },
  { id: 'hors-chaine', label: ui.nav.offChain },
  { id: 'contact', label: ui.nav.contact },
];

/** Barre du haut : liens vers les sections, langue, thème, et avancement de la lecture. */
export function Nav() {
  const { lang, setLang, t } = useLanguage();
  const [theme, toggleTheme] = useTheme();
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  // Section en cours de lecture.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const link of LINKS) {
      const section = document.getElementById(link.id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  // Trait d'avancement sous la barre.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const page = document.documentElement;
      const max = page.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.current?.style.setProperty('--progress', progress.toFixed(4));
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

  // Le menu mobile se ferme avec Échap.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className={open ? 'nav is-open' : 'nav'} ref={bar}>
      <a className="skip" href="#profil">
        {t(ui.nav.skip)}
      </a>
      <nav className="wrap nav-inner" aria-label="Sections">
        <a className="nav-name" href="#top" onClick={() => setOpen(false)}>
          {identity.fullName}
        </a>

        <ul className="nav-links" id="nav-links">
          {LINKS.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                className={active === link.id ? 'nav-link is-active' : 'nav-link'}
                aria-current={active === link.id ? 'true' : undefined}
                onClick={() => setOpen(false)}
              >
                {t(link.label)}
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-tools">
          {/* Choix de la langue : la langue en cours est surlignée. */}
          <div className="lang" role="group" aria-label={t(ui.nav.language)} data-lang={lang}>
            <button
              type="button"
              className={lang === 'fr' ? 'lang-option is-on' : 'lang-option'}
              aria-pressed={lang === 'fr'}
              onClick={() => setLang('fr')}
              lang="fr"
              title="Français"
            >
              <span className="lang-short">FR</span>
              <span className="lang-long">Français</span>
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'lang-option is-on' : 'lang-option'}
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
              lang="en"
              title="English"
            >
              <span className="lang-short">EN</span>
              <span className="lang-long">English</span>
            </button>
          </div>
          <button type="button" className="nav-tool nav-theme" onClick={toggleTheme} aria-label={t(ui.nav.theme)} title={t(ui.nav.theme)}>
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              aria-hidden="true"
              className={theme === 'dark' ? 'theme-icon' : 'theme-icon is-light'}
            >
              <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            className="nav-tool nav-menu"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="nav-links"
          >
            {open ? t(ui.nav.close) : t(ui.nav.menu)}
          </button>
        </div>
      </nav>
      <div className="nav-progress" aria-hidden="true" />
    </div>
  );
}
