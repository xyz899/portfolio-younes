import { offChain, ui } from '../content';
import { useLanguage } from '../i18n';
import { Calisthenics } from './Calisthenics';
import { Chess } from './Chess';
import { Piano } from './Piano';
import { SectionTitle } from './SectionTitle';
import { Stoic } from './Stoic';
import { Travels } from './Travels';

/** Ce que je fais loin de l'écran : échecs, calisthénie, piano, voyages, stoïcisme. */
export function OffChain() {
  const { t } = useLanguage();

  return (
    <section className="section section-offchain" id="hors-chaine">
      <div className="wrap">
        <SectionTitle>{t(ui.offChain.title)}</SectionTitle>
        <p className="lead offchain-intro">{t(offChain.intro)}</p>
        <Chess />
        <Calisthenics />
      </div>
      <Piano />
      <Travels />
      <div className="wrap">
        <Stoic />
      </div>
    </section>
  );
}
