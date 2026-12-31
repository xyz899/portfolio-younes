// Données et petites fonctions pour rejouer une partie d'échecs coup par coup.
// La partie : Paul Morphy contre le duc de Brunswick et le comte Isouard, Paris, 1858
// (« la Partie de l'Opéra »). Les coups ont été vérifiés avec un moteur de règles.

import type { Lang } from '../content';

export type PieceType = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';

export interface Piece {
  id: string;
  type: PieceType;
  white: boolean;
  square: string;
  captured: boolean;
}

export interface Ply {
  /** Notation algébrique anglaise (K, Q, R, B, N). */
  san: string;
  from: string;
  to: string;
  /** Case de la pièce prise, s'il y en a une. */
  capture?: string;
  /** Roque : déplacement de la tour [départ, arrivée]. */
  rook?: [string, string];
  check?: boolean;
  mate?: boolean;
}

export const OPERA_GAME: Ply[] = [
  { san: 'e4', from: 'e2', to: 'e4' },
  { san: 'e5', from: 'e7', to: 'e5' },
  { san: 'Nf3', from: 'g1', to: 'f3' },
  { san: 'd6', from: 'd7', to: 'd6' },
  { san: 'd4', from: 'd2', to: 'd4' },
  { san: 'Bg4', from: 'c8', to: 'g4' },
  { san: 'dxe5', from: 'd4', to: 'e5', capture: 'e5' },
  { san: 'Bxf3', from: 'g4', to: 'f3', capture: 'f3' },
  { san: 'Qxf3', from: 'd1', to: 'f3', capture: 'f3' },
  { san: 'dxe5', from: 'd6', to: 'e5', capture: 'e5' },
  { san: 'Bc4', from: 'f1', to: 'c4' },
  { san: 'Nf6', from: 'g8', to: 'f6' },
  { san: 'Qb3', from: 'f3', to: 'b3' },
  { san: 'Qe7', from: 'd8', to: 'e7' },
  { san: 'Nc3', from: 'b1', to: 'c3' },
  { san: 'c6', from: 'c7', to: 'c6' },
  { san: 'Bg5', from: 'c1', to: 'g5' },
  { san: 'b5', from: 'b7', to: 'b5' },
  { san: 'Nxb5', from: 'c3', to: 'b5', capture: 'b5' },
  { san: 'cxb5', from: 'c6', to: 'b5', capture: 'b5' },
  { san: 'Bxb5+', from: 'c4', to: 'b5', capture: 'b5', check: true },
  { san: 'Nbd7', from: 'b8', to: 'd7' },
  { san: 'O-O-O', from: 'e1', to: 'c1', rook: ['a1', 'd1'] },
  { san: 'Rd8', from: 'a8', to: 'd8' },
  { san: 'Rxd7', from: 'd1', to: 'd7', capture: 'd7' },
  { san: 'Rxd7', from: 'd8', to: 'd7', capture: 'd7' },
  { san: 'Rd1', from: 'h1', to: 'd1' },
  { san: 'Qe6', from: 'e7', to: 'e6' },
  { san: 'Bxd7+', from: 'b5', to: 'd7', capture: 'd7', check: true },
  { san: 'Nxd7', from: 'f6', to: 'd7', capture: 'd7' },
  { san: 'Qb8+', from: 'b3', to: 'b8', check: true },
  { san: 'Nxb8', from: 'd7', to: 'b8', capture: 'b8' },
  { san: 'Rd8#', from: 'd1', to: 'd8', mate: true },
];

const FILES = 'abcdefgh';
const BACK_RANK: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];

/** Position de départ : 32 pièces, chacune avec un identifiant stable. */
export function initialPieces(): Piece[] {
  const pieces: Piece[] = [];
  for (let file = 0; file < 8; file++) {
    const letter = FILES[file];
    pieces.push({ id: `w${BACK_RANK[file]}${letter}`, type: BACK_RANK[file], white: true, square: `${letter}1`, captured: false });
    pieces.push({ id: `wp${letter}`, type: 'p', white: true, square: `${letter}2`, captured: false });
    pieces.push({ id: `bp${letter}`, type: 'p', white: false, square: `${letter}7`, captured: false });
    pieces.push({ id: `b${BACK_RANK[file]}${letter}`, type: BACK_RANK[file], white: false, square: `${letter}8`, captured: false });
  }
  return pieces;
}

/** Position après `count` demi-coups (0 = position de départ). */
export function positionAfter(game: Ply[], count: number): Piece[] {
  const pieces = initialPieces();
  const at = (square: string) => pieces.find((piece) => !piece.captured && piece.square === square);
  for (let index = 0; index < count && index < game.length; index++) {
    const ply = game[index];
    const mover = at(ply.from);
    if (!mover) continue;
    if (ply.capture) {
      const victim = at(ply.capture);
      if (victim) victim.captured = true;
    }
    mover.square = ply.to;
    if (ply.rook) {
      const rook = at(ply.rook[0]);
      if (rook) rook.square = ply.rook[1];
    }
  }
  return pieces;
}

/** Coordonnées d'une case sur l'échiquier, Blancs en bas : colonne 0-7, rangée 0-7 depuis le haut. */
export function squareToCell(square: string): { column: number; row: number } {
  return { column: FILES.indexOf(square[0]), row: 8 - Number(square[1]) };
}

const FRENCH_LETTERS: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'F', N: 'C' };

/** En français, les pièces s'écrivent R, D, T, F, C (roi, dame, tour, fou, cavalier). */
export function localizeSan(san: string, lang: Lang): string {
  if (lang !== 'fr') return san;
  const first = san[0];
  return FRENCH_LETTERS[first] ? FRENCH_LETTERS[first] + san.slice(1) : san;
}
