import { useCallback, useEffect, useState } from 'react';

export type Theme = 'dark' | 'light';

/** Le thème réellement affiché : le choix explicite s'il existe, sinon celui du système. */
function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === 'dark' || chosen === 'light') return chosen;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/** Thème clair ou sombre, avec un bouton pour basculer. Le choix est gardé pour la prochaine visite. */
export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  useEffect(() => {
    const update = () => setTheme(currentTheme());
    const media = window.matchMedia('(prefers-color-scheme: light)');
    media.addEventListener('change', update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    update();
    return () => {
      media.removeEventListener('change', update);
      observer.disconnect();
    };
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem('theme', next);
    } catch {
      /* stockage indisponible */
    }
    setTheme(next);
  }, []);

  return [theme, toggle];
}
