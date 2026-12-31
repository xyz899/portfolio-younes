import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { offChain, ui } from '../content';
import { useLanguage } from '../i18n';
import { useInView } from '../hooks/useInView';
import { useAnimationFrame } from '../hooks/useAnimationFrame';
import { FUR_ELISE, KEYBOARD_FROM, KEYBOARD_TO, SCORE_LENGTH, SIXTEENTH, isBlackKey, noteName } from '../lib/score';
import { getAudio, playNote, type Voice } from '../lib/synth';

// ── Géométrie du clavier (en pourcentage de sa largeur) ─────────────────────

const KEYS = Array.from({ length: KEYBOARD_TO - KEYBOARD_FROM + 1 }, (_, index) => KEYBOARD_FROM + index);
const WHITE_KEYS = KEYS.filter((midi) => !isBlackKey(midi));
const WHITE_WIDTH = 100 / WHITE_KEYS.length;
const BLACK_WIDTH = WHITE_WIDTH * 0.58;

/** Nombre de touches blanches situées avant une note. */
const whitesBefore = (midi: number) => WHITE_KEYS.filter((white) => white < midi).length;

/** Position et largeur d'une note, pour sa touche comme pour sa barre dans la partition qui défile. */
function keyBox(midi: number): { left: number; width: number } {
  const before = whitesBefore(midi);
  return isBlackKey(midi)
    ? { left: before * WHITE_WIDTH - BLACK_WIDTH / 2, width: BLACK_WIDTH }
    : { left: before * WHITE_WIDTH, width: WHITE_WIDTH };
}

const formatTime = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

// ── Mon enregistrement ──────────────────────────────────────────────────────

const WAVE_BARS = 140;
type OfflineWindow = Window & { webkitOfflineAudioContext?: typeof OfflineAudioContext };

interface RecordingProps {
  src: string;
  /** La partition jouée par le site vient de démarrer : on met l'enregistrement en pause. */
  interrupted: boolean;
  onPlay: () => void;
}

/** Lecteur de l'enregistrement, avec la forme d'onde calculée à partir du fichier. */
function Recording({ src, interrupted, onPlay }: RecordingProps) {
  const { t } = useLanguage();
  const [ref, inView] = useInView<HTMLDivElement>({ margin: '0px 0px 40% 0px' });
  const audio = useRef<HTMLAudioElement>(null);
  const wave = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [peaks, setPeaks] = useState<number[] | null>(null);

  // La forme d'onde : on lit le fichier et on garde le niveau le plus fort de chaque tranche.
  useEffect(() => {
    if (!inView) return;
    let cancelled = false;
    (async () => {
      try {
        const Offline = window.OfflineAudioContext ?? (window as OfflineWindow).webkitOfflineAudioContext;
        if (!Offline) return;
        const response = await fetch(src);
        if (!response.ok) return;
        const decoded = await new Offline(1, 1, 44100).decodeAudioData(await response.arrayBuffer());
        const samples = decoded.getChannelData(0);
        const size = Math.floor(samples.length / WAVE_BARS);
        const levels: number[] = [];
        for (let bar = 0; bar < WAVE_BARS; bar++) {
          let peak = 0;
          for (let index = bar * size; index < (bar + 1) * size; index += 24) {
            const value = Math.abs(samples[index]);
            if (value > peak) peak = value;
          }
          levels.push(peak);
        }
        const loudest = Math.max(...levels, 0.001);
        if (!cancelled) setPeaks(levels.map((level) => Math.max(0.06, level / loudest)));
      } catch {
        /* pas de forme d'onde : le lecteur reste utilisable avec une ligne simple */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [inView, src]);

  useEffect(() => {
    if (interrupted) audio.current?.pause();
  }, [interrupted]);

  // Pendant la lecture, la partie déjà jouée de l'onde se colore en continu.
  useAnimationFrame(() => {
    const element = audio.current;
    if (!element || !wave.current) return;
    const total = element.duration || duration;
    wave.current.style.setProperty('--played', total ? `${((element.currentTime / total) * 100).toFixed(2)}%` : '0%');
  }, playing);

  const setPlayed = (seconds: number, total: number) => {
    wave.current?.style.setProperty('--played', total ? `${((seconds / total) * 100).toFixed(2)}%` : '0%');
  };

  const toggle = () => {
    const element = audio.current;
    if (!element) return;
    if (element.paused) {
      onPlay();
      void element.play().catch(() => setPlaying(false));
    } else {
      element.pause();
    }
  };

  const seekTo = (seconds: number) => {
    const element = audio.current;
    if (!element || !duration) return;
    element.currentTime = Math.min(duration, Math.max(0, seconds));
    setTime(element.currentTime);
    setPlayed(element.currentTime, duration);
  };

  const onPointer = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    seekTo(((event.clientX - box.left) / box.width) * duration);
  };

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') seekTo(time + 5);
    else if (event.key === 'ArrowLeft') seekTo(time - 5);
    else if (event.key === 'Home') seekTo(0);
    else if (event.key === 'End') seekTo(duration);
    else return;
    event.preventDefault();
  };

  const bars = peaks ?? Array.from({ length: WAVE_BARS }, () => 0.06);
  const layer = (className: string) => (
    <div className={className} aria-hidden="true">
      {bars.map((level, index) => (
        <span key={index} style={{ '--level': level } as CSSProperties} />
      ))}
    </div>
  );

  return (
    <div className="recording" ref={ref}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration || 0)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setTime(0);
          setPlayed(0, 1);
        }}
      />
      <button
        type="button"
        className="play-button"
        onClick={toggle}
        aria-label={t(playing ? ui.offChain.pauseRecording : ui.offChain.playRecording)}
        aria-pressed={playing}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5l11 7-11 7z" />}
        </svg>
      </button>
      <div className="recording-main">
        <p className="recording-title">
          <span>{t(ui.offChain.recording)}</span>
          <span className="recording-time">
            {formatTime(time)} / {formatTime(duration)}
          </span>
        </p>
        <div
          className={peaks ? 'wave is-ready' : 'wave'}
          ref={wave}
          role="slider"
          tabIndex={0}
          aria-label={t(ui.offChain.seek)}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${formatTime(time)} / ${formatTime(duration)}`}
          onPointerDown={onPointer}
          onKeyDown={onKey}
        >
          {layer('wave-layer')}
          {layer('wave-layer wave-played')}
        </div>
      </div>
    </div>
  );
}

// ── Le clavier et la partition qui défile ───────────────────────────────────

/** Le piano : mon enregistrement, puis un clavier qui joue les premières mesures de Für Elise. */
export function Piano() {
  const { lang, t } = useLanguage();
  const [playing, setPlaying] = useState(false);
  const [sounding, setSounding] = useState<number[]>([]);
  const [pressed, setPressed] = useState<number[]>([]);
  const track = useRef<HTMLDivElement>(null);
  const voices = useRef<Voice[]>([]);
  const clock = useRef<{ audio: AudioContext | null; start: number }>({ audio: null, start: 0 });
  const signature = useRef('');

  const stop = useCallback(() => {
    voices.current.forEach((voice) => voice.stop());
    voices.current = [];
    setPlaying(false);
    setSounding([]);
    signature.current = '';
    track.current?.style.setProperty('--elapsed', '0');
  }, []);

  useEffect(() => stop, [stop]);

  const start = () => {
    const audio = getAudio();
    const lead = 0.25;
    clock.current = { audio, start: audio ? audio.currentTime + lead : performance.now() / 1000 + lead };
    voices.current = [];
    if (audio) {
      for (const note of FUR_ELISE) {
        const voice = playNote(
          note.midi,
          clock.current.start + note.time * SIXTEENTH,
          note.length * SIXTEENTH,
          note.hand === 'left' ? 0.6 : 0.9,
        );
        if (voice) voices.current.push(voice);
      }
    }
    setPlaying(true);
  };

  useAnimationFrame(() => {
    const { audio, start: startTime } = clock.current;
    const now = audio ? audio.currentTime : performance.now() / 1000;
    const elapsed = (now - startTime) / SIXTEENTH;
    track.current?.style.setProperty('--elapsed', Math.max(0, elapsed).toFixed(3));

    const active = FUR_ELISE.filter((note) => elapsed >= note.time && elapsed < note.time + Math.max(0.85, note.length - 0.1)).map(
      (note) => note.midi,
    );
    const key = active.join(',');
    if (key !== signature.current) {
      signature.current = key;
      setSounding(active);
    }
    if (elapsed > SCORE_LENGTH + 5) stop();
  }, playing);

  // Jouer à la main : un clic sur une touche, ou un glissé d'une touche à l'autre.
  const press = (midi: number) => {
    playNote(midi, 0, 0.3, 0.9);
    setPressed((list) => (list.includes(midi) ? list : [...list, midi]));
  };
  const release = (midi: number) => setPressed((list) => list.filter((value) => value !== midi));

  const notes = useMemo(
    () =>
      FUR_ELISE.map((note, index) => {
        const box = keyBox(note.midi);
        const inset = isBlackKey(note.midi) ? 0 : box.width * 0.14;
        return {
          key: index,
          className: `roll-note is-${note.hand}${isBlackKey(note.midi) ? ' is-sharp' : ''}`,
          style: {
            left: `${(box.left + inset).toFixed(3)}%`,
            width: `${(box.width - inset * 2).toFixed(3)}%`,
            '--time': note.time,
            '--length': note.length,
          } as CSSProperties,
        };
      }),
    [],
  );

  const recording = offChain.piano.recording;

  return (
    <div className="piano">
      <div className="wrap piano-head">
        <div className="piano-text">
          <h3 className="subtitle">{t(offChain.piano.title)}</h3>
          <p>{t(offChain.piano.text)}</p>
        </div>
        {recording && <Recording src={`${import.meta.env.BASE_URL}${recording}`} interrupted={playing} onPlay={stop} />}
      </div>

      <div className="wrap piano-score">
        <p className="note">{t(offChain.piano.score)}</p>
        <button type="button" className="button button-small" onClick={playing ? stop : start}>
          {playing ? t(ui.offChain.stop) : t(ui.offChain.listen)}
        </button>
      </div>

      <div className="piano-band">
        <div className="roll" aria-hidden="true">
          <div className="roll-track" ref={track}>
            {notes.map((note) => (
              <span key={note.key} className={note.className} style={note.style} />
            ))}
          </div>
        </div>

        <div className="keys" role="group" aria-label={t(ui.offChain.keyboard)}>
          {KEYS.map((midi) => {
            const box = keyBox(midi);
            const on = sounding.includes(midi) || pressed.includes(midi);
            return (
              <button
                type="button"
                key={midi}
                tabIndex={-1}
                className={`key ${isBlackKey(midi) ? 'is-black' : 'is-white'}${on ? ' is-on' : ''}`}
                style={{ left: `${box.left.toFixed(3)}%`, width: `${box.width.toFixed(3)}%` }}
                aria-label={noteName(midi, lang)}
                onPointerDown={(event) => {
                  event.currentTarget.releasePointerCapture?.(event.pointerId);
                  press(midi);
                }}
                onPointerEnter={(event) => {
                  if (event.buttons === 1) press(midi);
                }}
                onPointerUp={() => release(midi)}
                onPointerLeave={() => release(midi)}
                onPointerCancel={() => release(midi)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
