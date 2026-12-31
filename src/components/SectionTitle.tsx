import type { CSSProperties } from 'react';
import { useInView } from '../hooks/useInView';

/** Grand titre de section. Ses lettres montent une à une quand il arrive à l'écran. */
export function SectionTitle({ children }: { children: string }) {
  const [ref, inView] = useInView<HTMLHeadingElement>();
  const words = children.split(' ');
  let position = 0;

  return (
    <h2 ref={ref} className={inView ? 'title is-in' : 'title'} aria-label={children}>
      {words.map((word, wordIndex) => (
        <span className="title-word" key={wordIndex} aria-hidden="true">
          {[...word].map((letter) => {
            const index = position++;
            return (
              <span className="title-letter" key={index} style={{ '--i': index } as CSSProperties}>
                {letter}
              </span>
            );
          })}
        </span>
      ))}
    </h2>
  );
}
