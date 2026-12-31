import { useCallback, useEffect, useRef, useState } from 'react';
import { chainBlocks, ui } from '../content';
import { useLanguage } from '../i18n';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { DIFFICULTY, GENESIS_PREVIOUS, hashBlock } from '../lib/sha256';

type BlockState = 'valid' | 'invalid' | 'mining';

interface Block {
  data: string;
  nonce: number;
  previous: string;
  hash: string;
  state: BlockState;
}

/** Nombre d'essais de nonce par image : assez lent pour voir le minage, assez rapide pour ne pas attendre. */
const TRIES_PER_FRAME = 150;

/** Recalcule les liens et les hash à partir du bloc `from`, sans toucher aux nonces. */
function relink(blocks: Block[], from = 0): Block[] {
  const next = blocks.slice();
  for (let index = from; index < next.length; index++) {
    const previous = index === 0 ? GENESIS_PREVIOUS : next[index - 1].hash;
    const hash = hashBlock(index, previous, next[index].data, next[index].nonce);
    next[index] = { ...next[index], previous, hash, state: hash.startsWith(DIFFICULTY) ? 'valid' : 'invalid' };
  }
  return next;
}

const fresh = (texts: string[]): Block[] =>
  relink(texts.map((data) => ({ data, nonce: 0, previous: '', hash: '', state: 'invalid' as BlockState })));

const formatNonce = (nonce: number) => nonce.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');

/**
 * Une vraie mini-blockchain.
 * Chaque bloc contient une ligne de texte, le hash du bloc précédent et un nonce.
 * Un bloc est valide quand son hash SHA-256 commence par « 000 » : il faut miner pour trouver le bon nonce.
 * Modifier un bloc change son hash, donc casse tous les blocs suivants.
 */
export function ChainDemo() {
  const { lang, t } = useLanguage();
  const reduced = useReducedMotion();
  const [blocks, setBlocks] = useState<Block[]>(() => fresh(chainBlocks.map((text) => text[lang])));
  const [edited, setEdited] = useState(false);
  const [mining, setMining] = useState(false);

  const live = useRef(blocks);
  const frame = useRef(0);
  const editedRef = useRef(false);

  const commit = useCallback((next: Block[]) => {
    live.current = next;
    setBlocks(next);
  }, []);

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    setMining(false);
  }, []);

  /** Mine, l'un après l'autre, tous les blocs invalides. */
  const mine = useCallback(() => {
    cancelAnimationFrame(frame.current);
    let index = live.current.findIndex((block) => block.state !== 'valid');
    if (index === -1) {
      setMining(false);
      return;
    }
    let nonce = 0;
    setMining(true);

    const step = () => {
      const current = live.current.slice();
      const previous = index === 0 ? GENESIS_PREVIOUS : current[index - 1].hash;
      const tries = reduced ? Number.MAX_SAFE_INTEGER : TRIES_PER_FRAME;
      let hash = '';
      let found = false;
      for (let attempt = 0; attempt < tries; attempt++) {
        hash = hashBlock(index, previous, current[index].data, nonce);
        if (hash.startsWith(DIFFICULTY)) {
          found = true;
          break;
        }
        nonce++;
      }
      current[index] = { ...current[index], previous, nonce, hash, state: found ? 'valid' : 'mining' };
      const next = found ? relink(current, index + 1) : current;
      commit(next);

      if (found) {
        index = next.findIndex((block) => block.state !== 'valid');
        nonce = 0;
        if (index === -1) {
          frame.current = 0;
          setMining(false);
          return;
        }
      }
      frame.current = requestAnimationFrame(step);
    };

    frame.current = requestAnimationFrame(step);
  }, [commit, reduced]);

  // Au chargement, et à chaque changement de langue, la chaîne est minée sous les yeux du visiteur
  // (sauf s'il a modifié un bloc : on garde alors son texte).
  useEffect(() => {
    if (!editedRef.current) {
      commit(fresh(chainBlocks.map((text) => text[lang])));
      mine();
    }
    return () => cancelAnimationFrame(frame.current);
  }, [lang, commit, mine]);

  const edit = (index: number, data: string) => {
    stop();
    editedRef.current = true;
    setEdited(true);
    const next = live.current.slice();
    next[index] = { ...next[index], data };
    commit(relink(next, index));
  };

  const reset = () => {
    editedRef.current = false;
    setEdited(false);
    commit(fresh(chainBlocks.map((text) => text[lang])));
    mine();
  };

  const broken = blocks.some((block) => block.state === 'invalid');
  const status = mining ? ui.chain.chainMining : broken ? ui.chain.chainBroken : ui.chain.chainValid;

  return (
    <section className="chain" aria-label={t(ui.chain.label)}>
      <ol className="chain-list">
        {blocks.map((block, index) => (
          <li className={`block is-${block.state}`} key={index}>
            <div className="block-head">
              <span className="block-index">
                {t(ui.chain.block)} {index}
              </span>
              <span className="block-state">
                {t(block.state === 'valid' ? ui.chain.valid : block.state === 'mining' ? ui.chain.mining : ui.chain.invalid)}
              </span>
            </div>
            <input
              className="block-data"
              id={`chain-block-${index}`}
              type="text"
              value={block.data}
              onChange={(event) => edit(index, event.target.value)}
              aria-label={`${t(ui.chain.block)} ${index}, ${t(ui.chain.data)}`}
              spellCheck={false}
              autoComplete="off"
              maxLength={80}
            />
            <dl className="block-fields">
              <div>
                <dt>{t(ui.chain.nonce)}</dt>
                <dd>{formatNonce(block.nonce)}</dd>
              </div>
              <div>
                <dt>{t(ui.chain.previous)}</dt>
                <dd>{block.previous.slice(0, 10)}…</dd>
              </div>
              <div className="block-hash">
                <dt>{t(ui.chain.hash)}</dt>
                <dd>
                  <span className="hash-proof">{block.hash.slice(0, DIFFICULTY.length)}</span>
                  {block.hash.slice(DIFFICULTY.length, 22)}…
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>

      <div className="chain-foot">
        <p className={`chain-status ${mining ? 'is-mining' : broken ? 'is-invalid' : 'is-valid'}`} role="status">
          {t(status)}
        </p>
        <div className="chain-actions">
          {edited && (
            <button type="button" className="text-button" onClick={reset}>
              {t(ui.chain.reset)}
            </button>
          )}
          <button type="button" className="button button-small" onClick={mine} disabled={!broken || mining}>
            {t(ui.chain.mine)}
          </button>
        </div>
      </div>
      <p className="chain-caption">{t(ui.chain.caption)}</p>
    </section>
  );
}
