import { medicine } from '../content';
import { useLanguage } from '../i18n';
import { Flow } from './Flow';

// Les protons qui dérivent dans l'espace intermembranaire : [x, y, délai].
const DRIFTING: Array<[number, number, number]> = [
  [150, 96, 0],
  [205, 66, 1.3],
  [262, 104, 0.6],
  [372, 78, 2],
  [398, 44, 0.9],
  [498, 100, 1.6],
  [520, 58, 0.3],
  [628, 88, 2.4],
  [56, 72, 1.1],
];

/**
 * La membrane interne d'une mitochondrie : la chaîne respiratoire et l'ATP synthase.
 * Les électrons passent de complexe en complexe jusqu'à l'oxygène ; les complexes I, III et IV
 * pompent des protons ; les protons reviennent par l'ATP synthase, qui tourne et fabrique l'ATP.
 */
export function Mitochondrion({ running }: { running: boolean }) {
  const { t } = useLanguage();
  const labels = medicine.mitochondrion.labels;

  return (
    <div className={running ? 'mito is-running' : 'mito'}>
      <div className="mito-scroll" tabIndex={0} role="group" aria-label={t(medicine.mitochondrion.alt)}>
        <svg className="mito-figure" viewBox="0 0 680 380" role="img" aria-label={t(medicine.mitochondrion.alt)}>
          <defs>
            <pattern id="lipids" width="9" height="54" patternUnits="userSpaceOnUse">
              <circle cx="4.5" cy="5" r="3" />
              <circle cx="4.5" cy="49" r="3" />
              <path d="M4.5 9V24M4.5 30V45" />
            </pattern>
          </defs>

          {/* La membrane */}
          <rect className="membrane" x="0" y="160" width="680" height="54" fill="url(#lipids)" />

          {/* Les protons de l'espace intermembranaire */}
          <g className="figure-text proton-text">
            {DRIFTING.map(([x, y, delay]) => (
              <text key={`${x}-${y}`} x={x} y={y} style={{ animationDelay: `${-delay}s` }}>
                H
                <tspan className="sup" dy="-5">
                  +
                </tspan>
              </text>
            ))}
          </g>

          {/* Les complexes */}
          <g className="complex">
            <path d="M68 150H132V226H132V276H98V226H68Z" />
            <rect x="188" y="202" width="54" height="54" rx="10" />
            <rect x="290" y="146" width="60" height="84" rx="12" />
            <rect x="420" y="150" width="60" height="78" rx="12" />
          </g>
          <g className="figure-text complex-name">
            <text x="100" y="196" textAnchor="middle">
              I
            </text>
            <text x="215" y="237" textAnchor="middle">
              II
            </text>
            <text x="320" y="196" textAnchor="middle">
              III
            </text>
            <text x="450" y="196" textAnchor="middle">
              IV
            </text>
          </g>

          {/* Les deux transporteurs mobiles */}
          <g className="carrier carrier-q">
            <circle cx="150" cy="187" r="10" />
            <text x="150" y="191" textAnchor="middle">
              Q
            </text>
          </g>
          <g className="carrier carrier-c">
            <circle cx="366" cy="134" r="10" />
            <text x="366" y="138" textAnchor="middle">
              c
            </text>
          </g>

          {/* L'ATP synthase */}
          <g className="synthase">
            <rect className="complex-shape" x="554" y="154" width="52" height="66" rx="8" />
            <g className="rotor">
              <path d="M560 187H600M566 172V202M580 168V206M594 172V202" />
            </g>
            <rect className="complex-shape" x="573" y="220" width="14" height="30" />
            <circle className="complex-shape" cx="580" cy="282" r="36" />
            <g className="head">
              <path d="M580 282L580 250M580 282L608 298M580 282L552 298" />
              <circle cx="580" cy="282" r="7" />
            </g>
          </g>

          {/* Les électrons : du NADH jusqu'à l'oxygène */}
          <path className="electron-route" d="M96 304L104 244L126 187L320 187L352 134L424 134L462 184L466 262" />
          <Flow
            d="M96 304L104 244L126 187L320 187L352 134L424 134L462 184L466 262"
            count={4}
            duration={6.4}
            radius={3.4}
            className="flow-dot flow-electron"
            running={running}
          />
          <Flow
            d="M215 262L215 214L236 187L300 187"
            count={1}
            duration={3.2}
            radius={3.4}
            className="flow-dot flow-electron"
            running={running}
          />

          {/* Les protons pompés, puis leur retour par l'ATP synthase */}
          <Flow d="M84 258L84 116" count={3} duration={2.2} radius={3.6} className="flow-dot flow-proton" running={running} />
          <Flow d="M334 258L334 108" count={3} duration={2.2} radius={3.6} className="flow-dot flow-proton" running={running} />
          <Flow d="M436 258L436 112" count={2} duration={2.2} radius={3.6} className="flow-dot flow-proton" running={running} />
          <Flow d="M580 104L580 246" count={4} duration={1.8} radius={3.6} className="flow-dot flow-proton" running={running} />

          {/* L'ATP qui sort */}
          <g className="figure-text atp">
            <text x="628" y="304">
              ATP
            </text>
            <text x="628" y="304" style={{ animationDelay: '-1.2s' }}>
              ATP
            </text>
          </g>

          {/* Les réactions et les deux compartiments */}
          <g className="figure-text">
            <text x="96" y="326" textAnchor="middle">
              NADH → NAD
              <tspan className="sup" dy="-5">
                +
              </tspan>
            </text>
            <text x="215" y="284" textAnchor="middle">
              FADH₂ → FAD
            </text>
            <text x="466" y="284" textAnchor="middle">
              ½ O₂ + 2 H
              <tspan className="sup" dy="-5">
                +
              </tspan>
              <tspan dy="5"> → H₂O</tspan>
            </text>
            <text x="536" y="344" textAnchor="end">
              ADP + Pᵢ
            </text>
            <text x="580" y="140" textAnchor="middle">
              {t(labels.synthase)}
            </text>
          </g>
          <g className="figure-text figure-space">
            <text x="12" y="28">
              {t(labels.space)}
            </text>
            <text x="12" y="366">
              {t(labels.matrix)}
            </text>
          </g>
        </svg>
      </div>

      <ul className="figure-keys">
        <li>
          <span className="key-dot key-electron" aria-hidden="true" />
          {t(labels.electrons)}
        </li>
        <li>
          <span className="key-dot key-proton" aria-hidden="true" />
          {t(labels.protons)}
        </li>
      </ul>
    </div>
  );
}
