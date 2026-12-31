import type { MouseEvent, ReactNode } from 'react';
import { identity } from '../content';
import { useLanguage } from '../i18n';

interface Downloads {
  save(request: { filename: string; data: Blob }): Promise<unknown>;
}

/** Le lien qui télécharge le CV en PDF, dans la langue affichée. Sans fichier indiqué dans `identity.cv`, il n'apparaît pas. */
export function CvLink({ className, children }: { className?: string; children: ReactNode }) {
  const { lang } = useLanguage();
  const file = identity.cv[lang];
  if (!file) return null;

  const href = `${import.meta.env.BASE_URL}${file}`;
  const filename = file.split('/').pop() ?? 'cv.pdf';

  // Sur un site normal, le lien suffit. Dans l'aperçu hébergé par Claude, les téléchargements passent par la page hôte.
  const onClick = async (event: MouseEvent<HTMLAnchorElement>) => {
    const host = (window as unknown as { claude?: { use?: (name: string) => Promise<Downloads | null> } }).claude;
    if (!host?.use) return;
    event.preventDefault();
    try {
      const wait = new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 2500));
      const downloads = await Promise.race([host.use('downloads'), wait]);
      if (!downloads) throw new Error('unavailable');
      const response = await fetch(href);
      if (!response.ok) throw new Error('missing');
      await downloads.save({ filename, data: await response.blob() });
    } catch (error) {
      // Refus de la personne : on n'insiste pas. Sinon, on ouvre le PDF dans un nouvel onglet.
      if ((error as { code?: string })?.code === 'declined') return;
      window.open(href, '_blank', 'noopener');
    }
  };

  return (
    <a className={className} href={href} download={filename} onClick={onClick}>
      {children}
    </a>
  );
}
