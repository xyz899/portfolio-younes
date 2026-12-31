import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { travels, ui } from '../content';
import { useLanguage } from '../i18n';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { TravelMap } from './TravelMap';

/** Temps entre deux avancées automatiques, en millisecondes. */
const ADVANCE = 3600;

/**
 * La galerie de voyages : une bande de photos qui défile toute seule, lieu après lieu.
 * C'est un vrai défilement horizontal : on peut aussi la faire glisser, utiliser les flèches
 * du clavier ou les boutons. Chaque photo bouge légèrement dans son cadre pendant le défilement.
 */
export function Travels() {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const places = travels.places.filter((place) => place.photos.length > 0);
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, margin: '0px' });
  const [current, setCurrent] = useState(0);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  const placeIndex = Math.min(current, Math.max(0, places.length - 1));
  const place = places[placeIndex];

  /** Fait glisser la bande d'une photo. Renvoie false si on est déjà au bout. */
  const slide = useCallback(
    (direction: 1 | -1): boolean => {
      const element = scroller.current;
      if (!element) return false;
      const items = Array.from(element.children) as HTMLElement[];
      // La marge de gauche de la bande : c'est là que s'aligne la photo en cours.
      const padding = items[0]?.offsetLeft ?? 0;
      const max = element.scrollWidth - element.clientWidth;
      const edge = element.scrollLeft + padding;
      const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
      if (direction > 0) {
        if (element.scrollLeft >= max - 4) return false;
        const next = items.find((item) => item.offsetLeft > edge + 4);
        element.scrollTo({ left: next ? Math.min(max, next.offsetLeft - padding) : max, behavior });
      } else {
        if (element.scrollLeft <= 4) return false;
        const previous = [...items].reverse().find((item) => item.offsetLeft < edge - 4);
        element.scrollTo({ left: previous ? Math.max(0, previous.offsetLeft - padding) : 0, behavior });
      }
      return true;
    },
    [reduced],
  );

  /** Avance d'une photo ; au bout d'un lieu, passe au lieu suivant (ou précédent). */
  const move = useCallback(
    (direction: 1 | -1) => {
      if (!slide(direction) && places.length > 0) {
        setCurrent((value) => (Math.min(value, places.length - 1) + direction + places.length) % places.length);
      }
    },
    [slide, places.length],
  );

  // Quand le lieu change, la bande repart du début.
  useEffect(() => {
    scroller.current?.scrollTo({ left: 0, behavior: 'auto' });
  }, [placeIndex]);

  // Défilement automatique, seulement quand la galerie est à l'écran et que personne n'y touche.
  useEffect(() => {
    if (!auto || held || !inView || reduced) return;
    const timer = window.setInterval(() => move(1), ADVANCE);
    return () => window.clearInterval(timer);
  }, [auto, held, inView, reduced, move]);

  // Chaque photo glisse un peu dans son cadre selon sa position : un léger effet de profondeur.
  useEffect(() => {
    const element = scroller.current;
    if (!element || reduced) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      const middle = box.left + box.width / 2;
      for (const item of Array.from(element.children) as HTMLElement[]) {
        const itemBox = item.getBoundingClientRect();
        const offset = Math.max(-1, Math.min(1, (itemBox.left + itemBox.width / 2 - middle) / box.width));
        item.style.setProperty('--shift', `${(offset * -5).toFixed(2)}%`);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    element.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      element.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced, placeIndex]);

  if (!place) return null;

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') move(1);
    else if (event.key === 'ArrowLeft') move(-1);
    else return;
    event.preventDefault();
    setAuto(false);
  };

  const pick = (index: number) => {
    setCurrent(index);
    setAuto(false);
  };

  const name = t(place.name);

  return (
    <div className="travels" id="voyages" ref={ref}>
      <div className="wrap travels-head">
        <div className="travels-intro">
          <h3 className="subtitle">{t(travels.title)}</h3>
          <p className="travels-text">{t(travels.text)}</p>

          {places.length > 1 && (
            <div className="places" role="group" aria-label={t(ui.offChain.places)}>
              {places.map((item, index) => (
                <button
                  type="button"
                  key={item.id}
                  className={index === placeIndex ? 'filter is-on' : 'filter'}
                  aria-pressed={index === placeIndex}
                  onClick={() => pick(index)}
                >
                  {t(item.name)} <span className="filter-count">{item.photos.length}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <TravelMap
          places={travels.places}
          current={place.id}
          running={inView && !reduced}
          onPick={(id) => pick(places.findIndex((item) => item.id === id))}
        />
      </div>

      <div className="wrap travels-place">
        {/* La clé change avec le lieu : les lettres rejouent leur entrée. */}
        <p className="place-name title is-in" key={`${place.id}-${name}`} aria-label={name}>
          <span className="title-word" aria-hidden="true">
            {[...name].map((letter, index) => (
              <span className="title-letter" key={index} style={{ '--i': index } as CSSProperties}>
                {letter === ' ' ? '\u00a0' : letter}
              </span>
            ))}
          </span>
        </p>
        <p className="place-meta">
          {t(place.country)}, {place.photos.length} {t(place.photos.length > 1 ? ui.offChain.photos : ui.offChain.photo)}
        </p>
      </div>

      <div
        className="strip"
        ref={scroller}
        tabIndex={0}
        role="group"
        aria-label={`${t(ui.offChain.gallery)}, ${name}`}
        onKeyDown={onKey}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onPointerDown={() => setAuto(false)}
        onWheel={(event) => {
          if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) setAuto(false);
        }}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        {place.photos.map((photo) => (
          <figure className="photo" key={photo.src} style={{ '--ratio': photo.width / photo.height } as CSSProperties}>
            <img
              src={`${import.meta.env.BASE_URL}${photo.src}`}
              alt={t(photo.alt)}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </figure>
        ))}
      </div>

      <div className="wrap travels-controls">
        <button
          type="button"
          className="icon-button"
          onClick={() => (setAuto(false), move(-1))}
          aria-label={t(ui.offChain.previousPhoto)}
          title={t(ui.offChain.previousPhoto)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => (setAuto(false), move(1))}
          aria-label={t(ui.offChain.nextPhoto)}
          title={t(ui.offChain.nextPhoto)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
        {!reduced && (
          <button type="button" className="text-button" onClick={() => setAuto((value) => !value)} aria-pressed={auto}>
            {auto ? t(ui.offChain.pause) : t(ui.offChain.play)}
          </button>
        )}
      </div>
    </div>
  );
}
