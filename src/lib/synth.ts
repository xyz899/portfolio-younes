// Petit synthétiseur « piano » fait avec l'API Web Audio.
// Aucun fichier son : chaque note est fabriquée par le navigateur.
// Le son ne démarre qu'après une action du visiteur (clic ou touche), comme l'exigent les navigateurs.

let context: AudioContext | null = null;
let master: GainNode | null = null;

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

/** Ouvre (ou réveille) la sortie audio. À appeler depuis un clic. */
export function getAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
    master = context.createGain();
    master.gain.value = 0.5;
    const compressor = context.createDynamicsCompressor();
    master.connect(compressor);
    compressor.connect(context.destination);
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** Numéro MIDI (60 = do central) vers fréquence en hertz. */
export const midiToFrequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export interface Voice {
  stop: () => void;
}

/**
 * Joue une note.
 * @param midi  numéro MIDI de la note
 * @param at    instant de départ, sur l'horloge de l'AudioContext (0 = tout de suite)
 * @param hold  durée tenue, en secondes
 * @param level volume de 0 à 1
 */
export function playNote(midi: number, at = 0, hold = 0.35, level = 0.8): Voice | null {
  const audio = getAudio();
  if (!audio || !master) return null;

  const start = Math.max(audio.currentTime + 0.005, at);
  const frequency = midiToFrequency(midi);
  // Les notes graves résonnent plus longtemps, comme sur un vrai piano.
  const release = Math.min(2.8, Math.max(0.9, 2.5 - (midi - 45) * 0.035));
  const end = start + hold + release;

  const envelope = audio.createGain();
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(0.42 * level, start + 0.008);
  envelope.gain.exponentialRampToValueAtTime(0.16 * level, start + 0.22);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);

  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 0.4;
  filter.frequency.setValueAtTime(Math.min(11000, frequency * 9), start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(700, frequency * 2.2), start + 0.7);

  const partials: Array<[number, OscillatorType, number]> = [
    [1, 'triangle', 1],
    [2, 'sine', 0.42],
    [3, 'sine', 0.16],
    [4.02, 'sine', 0.07],
  ];
  const oscillators = partials.map(([ratio, type, gain]) => {
    const oscillator = audio.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = frequency * ratio;
    const partialGain = audio.createGain();
    partialGain.gain.value = gain;
    oscillator.connect(partialGain);
    partialGain.connect(filter);
    oscillator.start(start);
    oscillator.stop(end + 0.05);
    return oscillator;
  });

  filter.connect(envelope);
  envelope.connect(master);

  return {
    stop() {
      const now = audio.currentTime;
      try {
        envelope.gain.cancelScheduledValues(now);
        envelope.gain.setTargetAtTime(0.0001, now, 0.03);
        oscillators.forEach((oscillator) => oscillator.stop(now + 0.25));
      } catch {
        /* la note était déjà terminée */
      }
    },
  };
}
