import type { KeyboardEvent } from 'react';
import { ui, type Place } from '../content';
import { useLanguage } from '../i18n';
import { useInView } from '../hooks/useInView';
import { LAND, MAP_HEIGHT, MAP_WIDTH, VISITED, project } from '../lib/map';
import { Flow } from './Flow';

interface Props {
  places: Place[];
  /** Identifiant du lieu dont les photos sont affichées. */
  current: string;
  running: boolean;
  onPick: (id: string) => void;
}

/**
 * La carte des voyages : le trajet se dessine d'un lieu à l'autre.
 * Un clic sur un lieu qui a des photos les affiche dans la galerie.
 */
export function TravelMap({ places, current, running, onPick }: Props) {
  const { t } = useLanguage();
  const [ref, seen] = useInView<SVGSVGElement>();
  const points = places.map((place) => project(place.at[0], place.at[1]));

  // Le trajet : une courbe légère entre deux lieux qui se suivent.
  const route = points
    .map(([x, y], index) => {
      if (index === 0) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
      const [fromX, fromY] = points[index - 1];
      const bend = 0.18;
      const middleX = (fromX + x) / 2 - (y - fromY) * bend;
      const middleY = (fromY + y) / 2 + (x - fromX) * bend;
      return `Q${middleX.toFixed(1)} ${middleY.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const onKey = (event: KeyboardEvent<SVGGElement>, id: string) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onPick(id);
  };

  return (
    <svg
      ref={ref}
      className={seen ? 'map is-in' : 'map'}
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      role="group"
      aria-label={t(ui.offChain.map)}
    >
      <path className="map-land" d={LAND} />
      {Object.entries(VISITED).map(([key, d]) => (
        <path key={key} className="map-visited" d={d} />
      ))}

      {points.length > 1 && (
        <>
          <path className="map-route" d={route} pathLength={1} />
          <Flow d={route} count={1} duration={7} radius={3.5} className="flow-dot map-traveller" running={running} />
        </>
      )}

      {places.map((place, index) => {
        const [x, y] = points[index];
        const left = place.label === 'left';
        const has = place.photos.length > 0;
        const active = place.id === current;
        const label = (
          <text className="map-name" x={x + (left ? -10 : 10)} y={y + 4} textAnchor={left ? 'end' : 'start'}>
            {t(place.name)}
          </text>
        );
        if (!has) {
          return (
            <g key={place.id} className="stop is-empty">
              <circle cx={x} cy={y} r="4.5" />
              {label}
              <text className="map-soon" x={x + (left ? -10 : 10)} y={y + 17} textAnchor={left ? 'end' : 'start'}>
                {t(ui.offChain.soon)}
              </text>
            </g>
          );
        }
        return (
          <g
            key={place.id}
            className={active ? 'stop is-on' : 'stop'}
            role="button"
            tabIndex={0}
            aria-pressed={active}
            aria-label={`${t(place.name)}, ${place.photos.length} ${t(ui.offChain.photos)}`}
            onClick={() => onPick(place.id)}
            onKeyDown={(event) => onKey(event, place.id)}
          >
            <circle className="stop-hit" cx={x} cy={y} r="16" />
            {active && <circle className="stop-ring" cx={x} cy={y} r="6" />}
            <circle cx={x} cy={y} r="5.5" />
            {label}
          </g>
        );
      })}
    </svg>
  );
}
