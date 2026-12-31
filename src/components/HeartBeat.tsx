import { useCallback, useEffect, useRef, useState } from 'react';
import { medicine, ui } from '../content';
import { useLanguage } from '../i18n';
import { useAnimationFrame } from '../hooks/useAnimationFrame';

/** Durée d'un battement à l'écran, en secondes (ralenti : un vrai battement dure moins d'une seconde). */
const CYCLE = 4.2;

// Les moments du battement, en fraction du cycle.
const ATRIA_END = 0.11; // l'onde a traversé les oreillettes
const AV_END = 0.22; // fin de la pause au nœud auriculo-ventriculaire
const HIS_END = 0.3; // l'onde a parcouru les ventricules
const SYSTOLE_END = 0.58; // fin de l'éjection

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
};
const bump = (p: number, centre: number, width: number) => Math.exp(-(((p - centre) / width) ** 2));

/** Le tracé de l'électrocardiogramme pour une fraction `p` du cycle (vers le haut = positif). */
function ecg(p: number): number {
  return (
    7 * bump(p, 0.06, 0.028) + // onde P
    -5 * bump(p, 0.243, 0.006) + // Q
    40 * bump(p, 0.258, 0.008) + // R
    -11 * bump(p, 0.274, 0.007) + // S
    12 * bump(p, 0.5, 0.045) // onde T
  );
}

const ECG_WIDTH = 400;
const ECG_BASE = 52;
const ECG_PATH = Array.from({ length: 401 }, (_, index) => {
  const p = index / 400;
  return `${index === 0 ? 'M' : 'L'}${(p * ECG_WIDTH).toFixed(1)} ${(ECG_BASE - ecg(p)).toFixed(1)}`;
}).join('');

// Les trajets du sang.
const AORTA = 'M236 226C232 190 207 150 197 112C189 72 214 44 250 44C282 44 300 62 302 86';
const PULMONARY = 'M178 226C178 186 190 152 215 130C236 113 266 104 304 100';
const FILL_RIGHT = 'M128 182C128 205 134 232 142 262';
const FILL_LEFT = 'M276 180C276 205 272 232 268 266';

function phaseAt(p: number): number {
  if (p < ATRIA_END) return 0;
  if (p < AV_END) return 1;
  if (p < HIS_END) return 2;
  if (p < SYSTOLE_END) return 3;
  return 4;
}

/**
 * Un battement de cœur : l'onde de dépolarisation part du nœud sinusal, traverse les oreillettes,
 * marque une pause au nœud auriculo-ventriculaire, descend dans les ventricules, qui se contractent
 * et éjectent le sang. L'électrocardiogramme se trace en même temps.
 */
export function HeartBeat({ running }: { running: boolean }) {
  const { t } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const cursor = useRef<SVGCircleElement>(null);
  const routes = useRef<Array<SVGPathElement | null>>([]);
  const dots = useRef<Array<SVGCircleElement | null>>([]);
  const [phase, setPhase] = useState(3);
  const shown = useRef(3);

  const draw = useCallback((elapsed: number) => {
    const element = root.current;
    if (!element) return;
    const p = (elapsed / CYCLE) % 1;
    const set = (name: string, value: number) => element.style.setProperty(name, value.toFixed(3));

    // L'onde : jusqu'où elle est arrivée, et combien de temps elle reste allumée.
    set('--wave-atria', ease(p / ATRIA_END));
    set('--lit-atria', p < AV_END ? 1 : 1 - clamp((p - AV_END) / 0.06));
    set('--node-av', p >= ATRIA_END - 0.02 && p < HIS_END ? 1 : 0.25);
    set('--node-sa', 0.35 + 0.65 * bump(p, 0, 0.05) + 0.65 * bump(p, 1, 0.05));
    set('--wave-vent', ease((p - AV_END) / (HIS_END - AV_END)));
    set('--lit-vent', p < AV_END ? 0 : p < SYSTOLE_END - 0.1 ? 1 : 1 - clamp((p - (SYSTOLE_END - 0.1)) / 0.1));

    // La contraction suit l'onde.
    set('--squeeze-atria', ease((p - 0.05) / 0.07) * (1 - ease((p - 0.17) / 0.08)));
    set('--squeeze-vent', ease((p - 0.27) / 0.08) * (1 - ease((p - 0.52) / 0.12)));

    // Le sang : éjecté pendant la systole, puis il remplit les ventricules.
    const systole = (p - 0.3) / (SYSTOLE_END - 0.3);
    const filling = p >= 0.64 ? ((p - 0.64) / 0.36) * 0.7 : p < 0.2 ? 0.7 + (p / 0.2) * 0.3 : -1;
    for (let index = 0; index < dots.current.length; index++) {
      const dot = dots.current[index];
      const route = routes.current[Math.floor(index / 4)];
      if (!dot || !route) continue;
      const progress = index < 8 ? systole : filling;
      const fraction = progress < 0 ? -1 : progress * 1.5 - (index % 4) * 0.16;
      if (fraction <= 0 || fraction >= 1) {
        dot.style.opacity = '0';
        continue;
      }
      const point = route.getPointAtLength(fraction * route.getTotalLength());
      dot.setAttribute('cx', point.x.toFixed(1));
      dot.setAttribute('cy', point.y.toFixed(1));
      dot.style.opacity = Math.min(1, fraction / 0.12, (1 - fraction) / 0.12).toFixed(2);
    }

    // L'électrocardiogramme.
    clip.current?.setAttribute('width', (p * ECG_WIDTH).toFixed(1));
    cursor.current?.setAttribute('cx', (p * ECG_WIDTH).toFixed(1));
    cursor.current?.setAttribute('cy', (ECG_BASE - ecg(p)).toFixed(1));

    const next = phaseAt(p);
    if (next !== shown.current) {
      shown.current = next;
      setPhase(next);
    }
  }, []);

  useAnimationFrame(draw, running);

  // À l'arrêt : le cœur est montré en pleine éjection.
  useEffect(() => {
    if (!running) draw(CYCLE * 0.4);
  }, [running, draw]);

  const labels = medicine.heart.labels;

  return (
    <div className="heart" ref={root}>
      <svg className="heart-figure" viewBox="40 24 320 386" role="img" aria-label={t(medicine.heart.alt)}>
        {/* Veine cave supérieure et veines pulmonaires */}
        <path className="vessel vessel-venous" d="M125 40V132" />
        <path className="vessel vessel-arterial vessel-thin" d="M352 150H306M352 174H306" />

        {/* Le muscle */}
        <path
          className="heart-muscle"
          d="M112 118C80 130 70 190 90 250C110 320 180 380 230 396C282 380 332 310 337 230C340 170 322 125 284 114C250 106 150 106 112 118Z"
        />
        <path
          className="heart-muscle-lit heart-lit-atria"
          d="M112 118C84 128 74 170 80 205H336C338 165 320 124 284 114C250 106 150 106 112 118Z"
        />
        <path
          className="heart-muscle-lit heart-lit-vent"
          d="M80 205C82 220 85 236 90 250C110 320 180 380 230 396C282 380 332 310 337 230C337 221 337 213 336 205Z"
        />

        {/* Les quatre cavités */}
        <ellipse className="cavity cavity-venous heart-atrium" cx="130" cy="164" rx="38" ry="38" />
        <ellipse className="cavity cavity-arterial heart-atrium" cx="275" cy="160" rx="38" ry="33" />
        <path className="cavity cavity-venous heart-ventricle" d="M100 226C104 216 168 214 190 224L206 346C176 338 112 290 100 226Z" />
        <path
          className="cavity cavity-arterial heart-ventricle"
          d="M224 224C250 214 308 214 318 228C322 292 282 350 234 372C224 348 218 262 224 224Z"
        />

        {/* Aorte (derrière) et tronc pulmonaire (devant) */}
        <path className="vessel vessel-arterial" d={AORTA} />
        <path className="vessel vessel-venous" d={PULMONARY} />

        {/* Le sang en mouvement */}
        {[AORTA, PULMONARY, FILL_RIGHT, FILL_LEFT].map((d, index) => (
          <path
            key={d}
            ref={(element) => {
              routes.current[index] = element;
            }}
            d={d}
            fill="none"
            stroke="none"
          />
        ))}
        {Array.from({ length: 16 }, (_, index) => (
          <circle
            key={index}
            ref={(element) => {
              dots.current[index] = element;
            }}
            className="flow-dot"
            r={index < 8 ? 4 : 3.2}
            style={{ opacity: 0 }}
          />
        ))}

        {/* Le tissu de conduction */}
        <g className="conduction conduction-rest">
          <path d="M120 138C140 160 170 190 196 214" />
          <path d="M120 138C114 176 150 206 196 214" />
          <path d="M120 138C170 118 232 124 272 148" />
          <path d="M196 214L207 236" />
          <path d="M207 236C204 280 207 322 212 356C172 336 106 286 92 226" />
          <path d="M207 236C214 280 220 330 228 382C280 356 326 292 328 230" />
        </g>
        <g className="conduction conduction-atria">
          <path pathLength={1} d="M120 138C140 160 170 190 196 214" />
          <path pathLength={1} d="M120 138C114 176 150 206 196 214" />
          <path pathLength={1} d="M120 138C170 118 232 124 272 148" />
        </g>
        <g className="conduction conduction-vent">
          <path pathLength={1} d="M196 214L207 236C204 280 207 322 212 356C172 336 106 286 92 226" />
          <path pathLength={1} d="M196 214L207 236C214 280 220 330 228 382C280 356 326 292 328 230" />
        </g>
        <circle className="node node-sa" cx="120" cy="138" r="7" />
        <circle className="node node-av" cx="196" cy="214" r="6" />

        {/* Les noms */}
        <g className="figure-text">
          <text x="130" y="170" textAnchor="middle" className="figure-code">
            {t(labels.rightAtrium)}
          </text>
          <text x="281" y="170" textAnchor="middle" className="figure-code">
            {t(labels.leftAtrium)}
          </text>
          <text x="146" y="282" textAnchor="middle" className="figure-code">
            {t(labels.rightVentricle)}
          </text>
          <text x="270" y="300" textAnchor="middle" className="figure-code">
            {t(labels.leftVentricle)}
          </text>
          <text x="108" y="36" textAnchor="end">
            {t(labels.venaCava)}
          </text>
          <text x="262" y="36">
            {t(labels.aorta)}
          </text>
          <text x="356" y="130" textAnchor="end">
            {t(labels.pulmonary)}
          </text>
          <text x="44" y="106">
            {t(labels.sinusNode)}
          </text>
          <path className="figure-leader" d="M82 111L112 132" />
        </g>
      </svg>

      <svg className="ecg" viewBox="0 0 400 70" aria-hidden="true">
        <defs>
          <clipPath id="ecg-drawn">
            <rect ref={clip} x="0" y="0" width="160" height="70" />
          </clipPath>
        </defs>
        <path className="ecg-ghost" d={ECG_PATH} />
        <path className="ecg-line" d={ECG_PATH} clipPath="url(#ecg-drawn)" />
        <circle ref={cursor} className="ecg-cursor" cx="160" cy={ECG_BASE} r="3.5" />
        <g className="figure-text">
          <text x={0.06 * ECG_WIDTH} y="34" textAnchor="middle">
            P
          </text>
          <text x={0.258 * ECG_WIDTH + 14} y="14">
            QRS
          </text>
          <text x={0.5 * ECG_WIDTH} y="30" textAnchor="middle">
            T
          </text>
        </g>
      </svg>

      <ol className="phases" aria-label={t(ui.medicine.phases)}>
        {medicine.heart.phases.map((item, index) => (
          <li key={index} className={index === phase ? 'phase is-on' : 'phase'} aria-current={index === phase ? 'step' : undefined}>
            <span className="phase-name">{t(item.name)}</span>
            <span className="phase-text">{t(item.text)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
