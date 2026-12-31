import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Lang, Text } from './content';

interface LanguageValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Renvoie le texte dans la langue en cours. */
  t: (text: Text) => string;
}

const LanguageContext = createContext<LanguageValue>({
  lang: 'fr',
  setLang: () => undefined,
  t: (text) => text.fr,
});

/** Langue de départ : le dernier choix du visiteur, sinon celle de son navigateur. */
function initialLang(): Lang {
  try {
    const stored = window.localStorage.getItem('lang');
    if (stored === 'fr' || stored === 'en') return stored;
  } catch {
    /* stockage indisponible : on continue sans */
  }
  const browser = typeof navigator !== 'undefined' ? navigator.language : 'fr';
  return browser.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem('lang', next);
    } catch {
      /* stockage indisponible */
    }
  }, []);

  const value = useMemo<LanguageValue>(() => ({ lang, setLang, t: (text) => text[lang] }), [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
