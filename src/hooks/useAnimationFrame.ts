import { useEffect, useRef } from 'react';

/**
 * Appelle `callback` à chaque image tant que `active` est vrai.
 * `elapsed` est le temps écoulé, en secondes, depuis le démarrage de la boucle.
 */
export function useAnimationFrame(callback: (elapsed: number) => void, active: boolean): void {
  const saved = useRef(callback);
  saved.current = callback;

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      saved.current((now - start) / 1000);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);
}
