import { useEffect, useRef, useState } from 'react';
import { contact, identity, ui } from '../content';
import { useLanguage } from '../i18n';
import { CvLink } from './CvLink';
import { SectionTitle } from './SectionTitle';

type CopyState = 'idle' | 'copied' | 'failed';

export function Contact() {
  const { t, lang } = useLanguage();
  const [copy, setCopy] = useState<CopyState>('idle');
  const address = useRef<HTMLAnchorElement>(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyAddress = async () => {
    let next: CopyState = 'copied';
    try {
      await navigator.clipboard.writeText(identity.email);
    } catch {
      // Copie refusée : on sélectionne l'adresse pour qu'elle se copie à la main.
      next = 'failed';
      if (address.current) {
        const range = document.createRange();
        range.selectNodeContents(address.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
    setCopy(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopy('idle'), 2600);
  };

  return (
    <section className="section section-contact" id="contact">
      <div className="wrap">
        <SectionTitle>{t(contact.title)}</SectionTitle>
        <p className="lead">{t(contact.text)}</p>

        <dl className="contact-list">
          {identity.email && (
            <div className="contact-row">
              <dt>{t(ui.contact.email)}</dt>
              <dd>
                <a className="contact-value" href={`mailto:${identity.email}`} ref={address}>
                  {identity.email}
                </a>
                <button type="button" className="button button-small" onClick={copyAddress}>
                  {t(copy === 'copied' ? ui.contact.copied : copy === 'failed' ? ui.contact.copyFailed : ui.contact.copy)}
                </button>
                <span className="visually-hidden" role="status">
                  {copy === 'copied' ? t(ui.contact.copied) : ''}
                </span>
              </dd>
            </div>
          )}
          <div className="contact-row">
            <dt>{t(ui.contact.github)}</dt>
            <dd>
              <a className="contact-value" href={identity.github} target="_blank" rel="noreferrer">
                github.com/{identity.githubHandle}
              </a>
            </dd>
          </div>
          {identity.cv[lang] && (
            <div className="contact-row">
              <dt>{t(ui.contact.cv)}</dt>
              <dd>
                <CvLink className="contact-value">{t(ui.contact.cvFile)}</CvLink>
              </dd>
            </div>
          )}
          {identity.linkedin && (
            <div className="contact-row">
              <dt>{t(ui.contact.linkedin)}</dt>
              <dd>
                <a className="contact-value" href={identity.linkedin} target="_blank" rel="noreferrer">
                  {identity.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  );
}
