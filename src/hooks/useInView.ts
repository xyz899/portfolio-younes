import { useEffect, useRef, useState, type RefObject } from 'react';

interface Options {
  /** Marge autour de la fenêtre, comme en CSS. Par défaut, on déclenche un peu avant l'entrée à l'écran. */
  margin?: string;
  /** true (par défaut) : reste vrai une fois vu. false : suit l'entrée et la sortie de l'écran. */
  once?: boolean;
}

/**
 * Dit si un élément est à l'écran.
 * Sert à lancer une animation au bon moment. Rien n'est caché en attendant :
 * la page est complète même sans défilement.
 */
export function useInView<T extends Element>({ margin = '0px 0px 12% 0px', once = true }: Options = {}): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [margin, once]);

  return [ref, inView];
}
