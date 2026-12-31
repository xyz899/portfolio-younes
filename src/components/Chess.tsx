import { useEffect, useMemo, useState } from 'react';
import { offChain, ui } from '../content';
import { useLanguage } from '../i18n';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { OPERA_GAME, localizeSan, positionAfter, squareToCell, type PieceType } from '../lib/chess';

const GAME = OPERA_GAME;
const FILES = 'abcdefgh';

/** Temps entre deux coups, pause sur le mat, pause avant de recommencer (en millisecondes). */
const MOVE_DELAY = 1150;
const MATE_DELAY = 4200;
const RESET_DELAY = 1400;

/** Le dessin des six pièces, sur une grille de 100 × 100. */
function PieceShapes() {
  return (
    <svg width="0" height="0" className="piece-defs" aria-hidden="true" focusable="false">
      <defs>
        <g id="piece-base">
          <path d="M27 88H73V82C73 79 71 77 68 77H32C29 77 27 79 27 82Z" />
        </g>
        <g id="piece-p">
          <path d="M40 77C42 66 45.5 58 45.5 50H54.5C54.5 58 58 66 60 77Z" />
          <path d="M39 45H61V51H39Z" />
          <circle cx="50" cy="33" r="12.5" />
          <use href="#piece-base" />
        </g>
        <g id="piece-r">
          <path d="M31 20H40.5V27H46V20H54V27H59.5V20H69V38L63 44V66L68 77H32L37 66V44L31 38Z" />
          <use href="#piece-base" />
        </g>
        <g id="piece-b">
          <path d="M50 23C61 31 66 41 66 49C66 56 61 60 57.5 62L62 77H38L42.5 62C39 60 34 56 34 49C34 41 39 31 50 23Z" />
          <circle cx="50" cy="17" r="5.5" />
          <path className="piece-cut" d="M55 34L47.5 45" />
          <use href="#piece-base" />
        </g>
        <g id="piece-n">
          <path d="M35 77C35 67 39 61 45 55C40 56 34 58 29 61L21 52C25 44 30 36 37 29L35 16L45 23C59 23 69 36 69 55C69 63 68 70 66 77Z" />
          <circle className="piece-cut" cx="39.5" cy="37" r="1.6" />
          <use href="#piece-base" />
        </g>
        <g id="piece-q">
          <path d="M24 34L34 64H66L76 34L63 50L59 27L50 48L41 27L37 50Z" />
          <path d="M34 64H66L68 77H32Z" />
          <circle cx="24" cy="31" r="4.2" />
          <circle cx="41" cy="24" r="4.2" />
          <circle cx="59" cy="24" r="4.2" />
          <circle cx="76" cy="31" r="4.2" />
          <use href="#piece-base" />
        </g>
        <g id="piece-k">
          <path d="M50 32C64 32 73 39 73 48C73 55 68 61 64.5 64L67 77H33L35.5 64C32 61 27 55 27 48C27 39 36 32 50 32Z" />
          <path d="M46.8 9H53.2V15.5H59.5V21.8H53.2V32H46.8V21.8H40.5V15.5H46.8Z" />
          <use href="#piece-base" />
        </g>
      </defs>
    </svg>
  );
}

const PIECE_NAMES: Record<PieceType, { fr: string; en: string }> = {
  k: { fr: 'roi', en: 'king' },
  q: { fr: 'dame', en: 'queen' },
  r: { fr: 'tour', en: 'rook' },
  b: { fr: 'fou', en: 'bishop' },
  n: { fr: 'cavalier', en: 'knight' },
  p: { fr: 'pion', en: 'pawn' },
};

/** L'échiquier rejoue la partie tout seul. On peut aussi avancer, reculer ou cliquer un coup. */
export function Chess() {
  const { lang, t } = useLanguage();
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, margin: '0px' });
  const [ply, setPly] = useState(0);
  const [playing, setPlaying] = useState(!reduced);

  const pieces = useMemo(() => positionAfter(GAME, ply), [ply]);
  const last = ply > 0 ? GAME[ply - 1] : null;
  const finished = ply >= GAME.length;

  // Lecture automatique, seulement quand l'échiquier est à l'écran.
  useEffect(() => {
    if (!playing || !inView) return;
    const delay = finished ? MATE_DELAY : ply === 0 ? RESET_DELAY : MOVE_DELAY;
    const timer = window.setTimeout(() => setPly(finished ? 0 : ply + 1), delay);
    return () => window.clearTimeout(timer);
  }, [playing, inView, ply, finished]);

  const go = (target: number) => {
    setPlaying(false);
    setPly(Math.min(GAME.length, Math.max(0, target)));
  };

  const moveLabel = (index: number) => {
    const number = Math.floor(index / 2) + 1;
    return `${number}${index % 2 ? '…' : '.'} ${localizeSan(GAME[index].san, lang)}`;
  };

  const status = last?.mate ? t(ui.offChain.mate) : last?.check ? t(ui.offChain.check) : '';
  const rows = Array.from({ length: Math.ceil(GAME.length / 2) }, (_, index) => index);

  return (
    <div className="chess" ref={ref}>
      <PieceShapes />

      <div className="board-frame">
        <div className="board" role="img" aria-label={t(ui.offChain.board)}>
          {Array.from({ length: 64 }, (_, index) => {
            const column = index % 8;
            const row = Math.floor(index / 8);
            const name = `${FILES[column]}${8 - row}`;
            const isLast = last && (last.from === name || last.to === name);
            return (
              <span key={name} className={`square ${(column + row) % 2 ? 'is-dark' : 'is-light'}${isLast ? ' is-last' : ''}`}>
                {column === 0 && <span className="square-rank">{8 - row}</span>}
                {row === 7 && <span className="square-file">{FILES[column]}</span>}
              </span>
            );
          })}

          {pieces.map((piece) => {
            const { column, row } = squareToCell(piece.square);
            const moving = last && !piece.captured && (piece.square === last.to || (last.rook && piece.square === last.rook[1]));
            return (
              <span
                key={piece.id}
                className={`piece ${piece.white ? 'is-white' : 'is-black'}${piece.captured ? ' is-captured' : ''}${moving ? ' is-moving' : ''}`}
                style={{ transform: `translate(${column * 100}%, ${row * 100}%)` }}
                title={`${PIECE_NAMES[piece.type][lang]} ${piece.square}`}
              >
                <svg viewBox="13 5 74 87" aria-hidden="true">
                  <use href={`#piece-${piece.type}`} />
                </svg>
              </span>
            );
          })}
        </div>
      </div>

      <div className="chess-side">
        <h3 className="subtitle">{t(offChain.chess.title)}</h3>
        <p className="chess-text">{t(offChain.chess.text)}</p>

        <div className="chess-controls">
          <button
            type="button"
            className="button button-small"
            onClick={() => (finished && !playing ? (setPly(0), setPlaying(true)) : setPlaying(!playing))}
          >
            {playing ? t(ui.offChain.pause) : t(ui.offChain.play)}
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => go(ply - 1)}
            disabled={ply === 0}
            aria-label={t(ui.offChain.previousMove)}
            title={t(ui.offChain.previousMove)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => go(ply + 1)}
            disabled={finished}
            aria-label={t(ui.offChain.nextMove)}
            title={t(ui.offChain.nextMove)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <button type="button" className="text-button" onClick={() => go(0)} disabled={ply === 0}>
            {t(ui.offChain.restart)}
          </button>
        </div>

        <p className="chess-status" role="status">
          <span className="chess-current">{ply === 0 ? t(ui.offChain.start) : moveLabel(ply - 1)}</span>
          {status && <span className={last?.mate ? 'chess-flag is-mate' : 'chess-flag'}>{status}</span>}
        </p>

        <ol className="moves" aria-label={t(ui.offChain.moves)}>
          {rows.map((row) => (
            <li className="moves-row" key={row}>
              <span className="moves-number">{row + 1}.</span>
              {[row * 2, row * 2 + 1].map((index) =>
                index < GAME.length ? (
                  <button
                    type="button"
                    key={index}
                    className={ply === index + 1 ? 'move is-current' : 'move'}
                    aria-current={ply === index + 1 ? 'step' : undefined}
                    onClick={() => go(index + 1)}
                  >
                    {localizeSan(GAME[index].san, lang)}
                  </button>
                ) : null,
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
