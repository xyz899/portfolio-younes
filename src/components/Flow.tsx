import { useCallback, useEffect, useRef } from 'react';
import { useAnimationFrame } from '../hooks/useAnimationFrame';

interface Props {
  /** Le trajet, au format d'un attribut `d` de SVG. */
  d: string;
  /** Nombre de points sur le trajet. */
  count?: number;
  /** Temps mis par un point pour parcourir le trajet, en secondes. */
  duration?: number;
  /** true : les points vont de la fin vers le début du trajet. */
  reverse?: boolean;
  radius?: number;
  className?: string;
  /** false : les points restent immobiles, répartis le long du trajet. */
  running: boolean;
}

/** Des points qui avancent le long d'un trajet : le sang dans une artère, des électrons, des protons. */
export function Flow({ d, count = 3, duration = 2.4, reverse = false, radius = 3, className = 'flow-dot', running }: Props) {
  const path = useRef<SVGPathElement>(null);
  const dots = useRef<Array<SVGCircleElement | null>>([]);

  const place = useCallback(
    (elapsed: number) => {
      const line = path.current;
      if (!line) return;
      const length = line.getTotalLength();
      for (let index = 0; index < count; index++) {
        const dot = dots.current[index];
        if (!dot) continue;
        let fraction = (elapsed / duration + index / count) % 1;
        // Les points apparaissent et disparaissent en douceur aux deux bouts.
        const edge = Math.min(1, fraction / 0.1, (1 - fraction) / 0.1);
        if (reverse) fraction = 1 - fraction;
        const point = line.getPointAtLength(fraction * length);
        dot.setAttribute('cx', point.x.toFixed(1));
        dot.setAttribute('cy', point.y.toFixed(1));
        dot.style.opacity = edge.toFixed(2);
      }
    },
    [count, duration, reverse],
  );

  useAnimationFrame(place, running);

  // À l'arrêt (ou avant la première image), les points sont posés le long du trajet.
  useEffect(() => {
    place(duration * 0.37);
  }, [place, duration, d]);

  return (
    <g aria-hidden="true">
      <path ref={path} d={d} fill="none" stroke="none" />
      {Array.from({ length: count }, (_, index) => (
        <circle
          key={index}
          ref={(element) => {
            dots.current[index] = element;
          }}
          className={className}
          r={radius}
        />
      ))}
    </g>
  );
}
