import { useRef, useState } from 'react';
import { offChain, ui } from '../content';
import { useLanguage } from '../i18n';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAnimationFrame } from '../hooks/useAnimationFrame';

// ── Le dessin (unités du SVG) ───────────────────────────────────────────────
const WIDTH = 300;
const HEIGHT = 560;
const CENTER = WIDTH / 2;
const BAR = 168; // hauteur de la barre
const GRIP = 60; // demi-écart des mains
const SHOULDER = 35; // demi-largeur des épaules
const ARM = 61; // longueur du bras, et de l'avant-bras
const TORSO = 108;
const HIP = 12;
const THIGH = 76;
const SHIN = 74;
const HEAD = 20;

// Hauteur des épaules dans les trois positions clés.
const HANG = BAR + 119; // suspendu, bras tendus
const TOP = BAR + 26; // menton au-dessus de la barre
const SUPPORT = BAR - 112; // en appui, bras tendus au-dessus de la barre

// ── Le mouvement ────────────────────────────────────────────────────────────
// `level` vaut 0 suspendu, 1 en haut de la traction, 2 en appui au-dessus de la barre.
interface Key {
  at: number;
  level: number;
}

const KEYS: Key[] = [
  { at: 0, level: 0 },
  { at: 0.7, level: 0 },
  { at: 1.45, level: 1 }, // traction 1
  { at: 1.6, level: 1 },
  { at: 2.4, level: 0 },
  { at: 2.6, level: 0 },
  { at: 3.35, level: 1 }, // traction 2
  { at: 3.5, level: 1 },
  { at: 4.3, level: 0 },
  { at: 4.5, level: 0 },
  { at: 5.25, level: 1 }, // traction 3
  { at: 5.4, level: 1 },
  { at: 6.2, level: 0 },
  { at: 6.7, level: 0 },
  { at: 7.3, level: 1 }, // muscle-up : on tire…
  { at: 7.95, level: 2 }, // … et on passe au-dessus
  { at: 9.2, level: 2 },
  { at: 9.9, level: 1 },
  { at: 10.7, level: 0 },
  { at: 11.3, level: 0 },
];
const PERIOD = KEYS[KEYS.length - 1].at;
const REP_TIMES = [1.45, 3.35, 5.25];
const MUSCLE_UP_TIME = 7.95;

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const mix = (a: number, b: number, x: number) => a + (b - a) * x;

function levelAt(time: number): number {
  for (let index = 1; index < KEYS.length; index++) {
    if (time <= KEYS[index].at) {
      const from = KEYS[index - 1];
      const to = KEYS[index];
      const span = to.at - from.at;
      return mix(from.level, to.level, span > 0 ? ease((time - from.at) / span) : 1);
    }
  }
  return 0;
}

interface Pose {
  head: [number, number];
  /** Le buste : un trapèze, large aux épaules, étroit aux hanches. */
  torso: string;
  arms: [string, string];
  legs: [string, string];
}

const point = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;

/** Calcule la position de chaque articulation pour une hauteur d'épaules donnée. */
function poseAt(level: number, time: number): Pose {
  const shoulderY = level <= 1 ? mix(HANG, TOP, level) : mix(TOP, SUPPORT, level - 1);
  const sway = Math.sin(time * 1.7) * 2.2;
  const x = CENTER + sway * (level > 1.5 ? 0.3 : 1);

  // Le coude : au milieu de la ligne épaule-main, repoussé sur le côté de ce qu'il faut
  // pour que le bras garde sa longueur. La direction tourne du bas (traction) vers le haut (appui).
  const turn = Math.min(1, Math.max(0, level - 1));
  const arm = (side: -1 | 1) => {
    const sx = x + side * SHOULDER;
    const hx = CENTER + side * GRIP;
    const dx = hx - sx;
    const dy = BAR - shoulderY;
    const distance = Math.min(Math.hypot(dx, dy), ARM * 2 - 0.5);
    const bulge = Math.sqrt(Math.max(0, ARM * ARM - (distance / 2) ** 2));
    const length = Math.hypot(dx, dy) || 1;
    // Perpendiculaire tournée vers l'extérieur et vers le bas…
    const downX = side * Math.abs(dy / length);
    const downY = Math.abs(dx / length);
    // … et vers l'extérieur et vers le haut.
    const upX = side * Math.abs(dy / length);
    const upY = -Math.abs(dx / length);
    const angle = mix(Math.atan2(downY, downX * side), Math.atan2(upY, upX * side), ease(turn));
    const ex = (sx + hx) / 2 + side * Math.cos(angle) * bulge;
    const ey = (shoulderY + BAR) / 2 + Math.sin(angle) * bulge;
    return `${point(hx, BAR)} ${point(ex, ey)} ${point(sx, shoulderY)}`;
  };

  const hipY = shoulderY + TORSO;
  const hipX = x - sway * 0.6;
  // Les jambes : un léger balancier, et les genoux qui montent un peu pendant l'effort.
  const effort = level <= 1 ? Math.sin(level * Math.PI) : Math.sin((level - 1) * Math.PI);
  const swing = Math.sin(time * 1.7 + 0.9) * 0.05;
  const leg = (side: -1 | 1) => {
    const thigh = swing + side * (0.035 + effort * 0.05);
    const kx = hipX + side * HIP + Math.sin(thigh) * THIGH;
    const ky = hipY + Math.cos(thigh) * THIGH * (1 - effort * 0.06);
    const shin = swing * 1.8 - side * effort * 0.07;
    const fx = kx + Math.sin(shin) * SHIN;
    const fy = ky + Math.cos(shin) * SHIN;
    return `${point(hipX + side * HIP, hipY)} ${point(kx, ky)} ${point(fx, fy)}`;
  };

  return {
    head: [x, shoulderY - HEAD - 10],
    torso: `${point(x - SHOULDER, shoulderY)} ${point(x + SHOULDER, shoulderY)} ${point(hipX + HIP + 2, hipY)} ${point(hipX - HIP - 2, hipY)}`,
    arms: [arm(-1), arm(1)],
    legs: [leg(-1), leg(1)],
  };
}

const REST = poseAt(0, 0);

/** Un personnage qui enchaîne trois tractions et un muscle-up, en boucle. */
export function Calisthenics() {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, margin: '0px' });
  const [reps, setReps] = useState(3);
  const [above, setAbove] = useState(false);

  const head = useRef<SVGCircleElement>(null);
  const torso = useRef<SVGPolygonElement>(null);
  const armLeft = useRef<SVGPolylineElement>(null);
  const armRight = useRef<SVGPolylineElement>(null);
  const legLeft = useRef<SVGPolylineElement>(null);
  const legRight = useRef<SVGPolylineElement>(null);
  const counted = useRef({ reps: 3, above: false });

  useAnimationFrame((elapsed) => {
    const time = elapsed % PERIOD;
    const pose = poseAt(levelAt(time), elapsed);

    head.current?.setAttribute('cx', pose.head[0].toFixed(1));
    head.current?.setAttribute('cy', pose.head[1].toFixed(1));
    torso.current?.setAttribute('points', pose.torso);
    armLeft.current?.setAttribute('points', pose.arms[0]);
    armRight.current?.setAttribute('points', pose.arms[1]);
    legLeft.current?.setAttribute('points', pose.legs[0]);
    legRight.current?.setAttribute('points', pose.legs[1]);

    // Le compteur ne change que quand une répétition est terminée.
    const done = REP_TIMES.filter((moment) => time >= moment).length;
    const up = time >= MUSCLE_UP_TIME;
    if (done !== counted.current.reps || up !== counted.current.above) {
      counted.current = { reps: done, above: up };
      setReps(done);
      setAbove(up);
    }
  }, inView && !reduced);

  return (
    <div className="cali" ref={ref}>
      <div className="cali-text">
        <h3 className="subtitle">{t(offChain.calisthenics.title)}</h3>
        <p>{t(offChain.calisthenics.text)}</p>
        <p className="cali-count" aria-hidden="true">
          <span className="cali-number">{reps}</span>
          <span className="cali-unit">{t(reps > 1 ? ui.offChain.pullUps : ui.offChain.pullUp)}</span>
          <span className={above ? 'cali-extra is-on' : 'cali-extra'}>+ {t(ui.offChain.muscleUp)}</span>
        </p>
      </div>

      <div className="cali-stage">
        <svg className="cali-figure" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={t(ui.offChain.figure)}>
          <g className="cali-body">
            <polyline ref={legLeft} points={REST.legs[0]} />
            <polyline ref={legRight} points={REST.legs[1]} />
            <polygon ref={torso} className="cali-torso" points={REST.torso} />
            <polyline ref={armLeft} points={REST.arms[0]} />
            <polyline ref={armRight} points={REST.arms[1]} />
            <circle ref={head} className="cali-head" cx={REST.head[0]} cy={REST.head[1]} r={HEAD} />
          </g>
          <circle className="cali-hand" cx={CENTER - GRIP} cy={BAR} r="8" />
          <circle className="cali-hand" cx={CENTER + GRIP} cy={BAR} r="8" />
        </svg>
      </div>
    </div>
  );
}
