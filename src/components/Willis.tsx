import { useState } from 'react';
import { medicine, ui } from '../content';
import { useLanguage } from '../i18n';
import { Flow } from './Flow';

/** Symétrique d'un trajet par rapport à l'axe du milieu (x = 250) : seuls M, L et C sont utilisés. */
const mirror = (d: string) => d.replace(/([MLC ])(\d+(?:\.\d+)?) /g, (_, lead: string, x: string) => `${lead}${500 - Number(x)} `);

// Vue de dessous, l'avant du cerveau en haut. Chaque trajet est écrit dans le sens normal du sang.
const BASILAR = 'M250 340 L250 252';
const VERTEBRAL = 'M222 412 C226 384 238 358 250 340';
const P1 = 'M250 252 C265 242 280 238 296 238';
const P2 = 'M296 238 C330 240 360 256 384 284';
const CAROTID = 'M358 224 C342 218 324 206 312 190';
const MIDDLE = 'M312 190 C345 180 380 172 414 168';
const A1 = 'M312 190 C300 170 282 152 266 140';
const A2 = 'M266 140 C262 110 264 80 260 48';
const POSTERIOR_COMM = 'M312 190 L296 238';
const ANTERIOR_COMM = 'M234 140 L266 140';

/**
 * Le polygone de Willis : le cercle d'artères à la base du cerveau.
 * Deux carotides internes et le tronc basilaire l'alimentent ; les artères communicantes relient le tout.
 * Si on bouche une carotide, le sang passe par les communicantes : c'est tout l'intérêt du cercle.
 */
export function Willis({ running }: { running: boolean }) {
  const { t } = useLanguage();
  const [blocked, setBlocked] = useState(false);
  const flow = { running, className: 'flow-dot', radius: 3 };

  return (
    <div className="willis">
      <svg className="willis-figure" viewBox="60 28 380 396" role="img" aria-label={t(medicine.willis.alt)}>
        {/* Les artères */}
        <g className="artery">
          <path d={VERTEBRAL} />
          <path d={mirror(VERTEBRAL)} />
          <path d={BASILAR} />
          <path d={`${P1} ${P2.replace('M296 238', '')}`} />
          <path d={mirror(`${P1} ${P2.replace('M296 238', '')}`)} />
          <path d={mirror(CAROTID)} />
          <path className={blocked ? 'is-blocked' : undefined} d={CAROTID} />
          <path d={MIDDLE} />
          <path d={mirror(MIDDLE)} />
          <path d={`${A1} ${A2.replace('M266 140', '')}`} />
          <path d={mirror(`${A1} ${A2.replace('M266 140', '')}`)} />
        </g>
        <g className={blocked ? 'artery artery-comm is-relay' : 'artery artery-comm'}>
          <path d={ANTERIOR_COMM} />
          <path d={POSTERIOR_COMM} />
          <path d={mirror(POSTERIOR_COMM)} />
        </g>

        {/* Le sang */}
        <Flow d={VERTEBRAL} duration={2.2} count={2} {...flow} />
        <Flow d={mirror(VERTEBRAL)} duration={2.2} count={2} {...flow} />
        <Flow d={BASILAR} duration={2} count={3} {...flow} />
        <Flow d={`${P1} ${P2.replace('M296 238', '')}`} duration={3} count={3} {...flow} />
        <Flow d={mirror(`${P1} ${P2.replace('M296 238', '')}`)} duration={3} count={3} {...flow} />
        <Flow d={mirror(CAROTID)} duration={1.4} count={2} {...flow} />
        <Flow d={mirror(MIDDLE)} duration={2.4} count={3} {...flow} />
        <Flow d={mirror(`${A1} ${A2.replace('M266 140', '')}`)} duration={3.2} count={3} {...flow} />
        <Flow d={MIDDLE} duration={2.4} count={3} {...flow} />
        <Flow d={A2} duration={2.2} count={2} {...flow} />
        {blocked ? (
          <>
            {/* Le relais : la communicante antérieure et la communicante postérieure alimentent le côté bouché. */}
            <Flow d={ANTERIOR_COMM} duration={1} count={2} {...flow} className="flow-dot flow-relay" />
            <Flow d={A1} duration={1.6} count={2} reverse {...flow} className="flow-dot flow-relay" />
            <Flow d={POSTERIOR_COMM} duration={1.4} count={2} reverse {...flow} className="flow-dot flow-relay" />
          </>
        ) : (
          <>
            <Flow d={CAROTID} duration={1.4} count={2} {...flow} />
            <Flow d={A1} duration={1.6} count={2} {...flow} />
          </>
        )}

        {blocked && (
          <g className="artery-stop">
            <path d="M330 222L346 200" />
            <path d="M326 199L350 223" />
          </g>
        )}

        {/* Les abréviations ; les noms complets sont dans la légende. */}
        <g className="figure-text figure-code">
          <text x="222" y="66" textAnchor="end">
            {t(medicine.willis.codes.anterior)}
          </text>
          <text x="250" y="166" textAnchor="middle">
            {t(medicine.willis.codes.anteriorComm)}
          </text>
          <text x="92" y="158">
            {t(medicine.willis.codes.middle)}
          </text>
          <text x="128" y="246" textAnchor="end">
            {t(medicine.willis.codes.carotid)}
          </text>
          <text x="212" y="226">
            {t(medicine.willis.codes.posteriorComm)}
          </text>
          <text x="112" y="304" textAnchor="end">
            {t(medicine.willis.codes.posterior)}
          </text>
          <text x="262" y="304">
            {t(medicine.willis.codes.basilar)}
          </text>
          <text x="282" y="400">
            {t(medicine.willis.codes.vertebral)}
          </text>
        </g>
        <g className="figure-text">
          <text x="434" y="44" textAnchor="end">
            {t(medicine.willis.front)}
          </text>
          <text x="434" y="414" textAnchor="end">
            {t(medicine.willis.back)}
          </text>
        </g>
      </svg>

      <div className="figure-actions">
        <button type="button" className="button button-small" aria-pressed={blocked} onClick={() => setBlocked((value) => !value)}>
          {t(blocked ? ui.medicine.unblock : ui.medicine.block)}
        </button>
        <p className="note" role="status">
          {t(blocked ? medicine.willis.blockedText : medicine.willis.normalText)}
        </p>
      </div>

      <dl className="legend">
        {medicine.willis.legend.map((item) => (
          <div key={item.code.fr}>
            <dt>{t(item.code)}</dt>
            <dd>{t(item.name)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
