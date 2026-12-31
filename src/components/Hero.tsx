import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { identity, ui } from '../content';
import { useLanguage } from '../i18n';
import { NAME_NOTES } from '../lib/score';
import { playNote } from '../lib/synth';
import { ChainDemo } from './ChainDemo';
import { CvLink } from './CvLink';

/** L'accueil : le prénom en très grand (chaque lettre est une touche de piano) et la mini-blockchain. */
export function Hero() {
  const { t } = useLanguage();
  const [pressed, setPressed] = useState<number | null>(null);
  const timer = useRef(0);
  const letters = [...identity.firstName.toUpperCase()];

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Un clic sur une lettre joue sa note : les six lettres donnent le début de Für Elise.
  const play = (index: number) => {
    playNote(NAME_NOTES[index % NAME_NOTES.length], 0, 0.3, 0.85);
    setPressed(index);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPressed(null), 220);
  };

  return (
    <header className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-main">
          <div className="hero-top">
            {identity.available && (
              <p className="hero-status">
                <span className="hero-pulse" aria-hidden="true" />
                {t(ui.hero.available)}
              </p>
            )}

            <h1 className="hero-name" aria-label={identity.fullName}>
              {letters.map((letter, index) => (
                <span
                  key={index}
                  className={pressed === index ? 'hero-letter is-down' : 'hero-letter'}
                  style={{ '--i': index } as CSSProperties}
                  onPointerDown={() => play(index)}
                  aria-hidden="true"
                >
                  {letter}
                </span>
              ))}
            </h1>

            <p className="hero-role">{t(identity.role)}</p>
          </div>

          <div className="hero-bottom">
            <p className="hero-lede">{t(identity.lede)}</p>

            <div className="hero-actions">
              <a className="button button-primary" href="#projets">
                {t(ui.hero.seeProjects)}
              </a>
              <a className="button" href={identity.github} target="_blank" rel="noreferrer">
                {t(ui.hero.openGithub)}
              </a>
              <CvLink className="button">{t(ui.hero.downloadCv)}</CvLink>
            </div>

            <p className="hero-hint">{t(ui.hero.letters)}</p>
          </div>
        </div>

        <ChainDemo />
      </div>
    </header>
  );
}
