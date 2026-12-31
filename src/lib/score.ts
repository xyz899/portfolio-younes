// Les premières mesures de « Für Elise » (Beethoven, 1810), écrites note par note.
// Le temps est compté en doubles croches : la mesure à 3/8 en contient six.

export interface ScoreNote {
  /** Départ, en doubles croches depuis le début. */
  time: number;
  /** Numéro MIDI (60 = do central). */
  midi: number;
  /** Durée, en doubles croches. */
  length: number;
  hand: 'right' | 'left';
}

const E5 = 76,
  DS5 = 75,
  D5 = 74,
  C5 = 72,
  B4 = 71,
  A4 = 69,
  GS4 = 68,
  E4 = 64,
  C4 = 60;
const A3 = 57,
  GS3 = 56,
  E3 = 52,
  A2 = 45,
  E2 = 40;

const right = (time: number, midi: number, length = 1): ScoreNote => ({ time, midi, length, hand: 'right' });
const left = (time: number, midi: number, length = 1): ScoreNote => ({ time, midi, length, hand: 'left' });

export const FUR_ELISE: ScoreNote[] = [
  // levée
  right(0, E5),
  right(1, DS5),
  // mesure 1
  right(2, E5),
  right(3, DS5),
  right(4, E5),
  right(5, B4),
  right(6, D5),
  right(7, C5),
  // mesure 2
  right(8, A4, 2),
  left(8, A2, 3),
  left(9, E3, 2),
  left(10, A3),
  right(11, C4),
  right(12, E4),
  right(13, A4),
  // mesure 3
  right(14, B4, 2),
  left(14, E2, 3),
  left(15, E3, 2),
  left(16, GS3),
  right(17, E4),
  right(18, GS4),
  right(19, B4),
  // mesure 4
  right(20, C5, 2),
  left(20, A2, 3),
  left(21, E3, 2),
  left(22, A3),
  right(23, E4),
  right(24, E5),
  right(25, DS5),
  // mesure 5
  right(26, E5),
  right(27, DS5),
  right(28, E5),
  right(29, B4),
  right(30, D5),
  right(31, C5),
  // mesure 6
  right(32, A4, 2),
  left(32, A2, 3),
  left(33, E3, 2),
  left(34, A3),
  right(35, C4),
  right(36, E4),
  right(37, A4),
  // mesure 7
  right(38, B4, 2),
  left(38, E2, 3),
  left(39, E3, 2),
  left(40, GS3),
  right(41, E4),
  right(42, C5),
  right(43, B4),
  // mesure 8
  right(44, A4, 4),
  left(44, A2, 3),
  left(45, E3, 2),
  left(46, A3, 2),
];

/** Durée d'une double croche, en secondes. */
export const SIXTEENTH = 0.2;

/** Longueur totale de l'extrait, en doubles croches. */
export const SCORE_LENGTH = Math.max(...FUR_ELISE.map((note) => note.time + note.length));

/** Les six premières notes de la main droite : une par lettre de « Younes ». */
export const NAME_NOTES = [E5, DS5, E5, DS5, E5, B4];

/** Clavier affiché : du do 2 au do 6. */
export const KEYBOARD_FROM = 36;
export const KEYBOARD_TO = 84;

const BLACK = new Set([1, 3, 6, 8, 10]);
export const isBlackKey = (midi: number) => BLACK.has(midi % 12);

const NAMES_FR = ['do', 'do♯', 'ré', 'ré♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si'];
const NAMES_EN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

/** Nom d'une note : « mi 4 » en français, « E5 » en anglais (le do central est do 3 en France, C4 ailleurs). */
export function noteName(midi: number, lang: 'fr' | 'en'): string {
  const octave = Math.floor(midi / 12) - 1;
  return lang === 'fr' ? `${NAMES_FR[midi % 12]} ${octave - 1}` : `${NAMES_EN[midi % 12]}${octave}`;
}
