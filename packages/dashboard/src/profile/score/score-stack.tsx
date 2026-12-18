import type { ReactNode } from 'react';

const LAYERS = ['depth', 'face', 'foil', 'glitter', 'glare'] as const;

/** One run of text drawn five times over, each copy painting one layer of the finish. */
export function ScoreStack({ part, children }: { part: 'x' | 'number'; children: ReactNode }) {
  return (
    <span className="return-score-stack" data-part={part}>
      {LAYERS.map((layer) => (
        <span key={layer} className="return-score-layer" data-layer={layer}>
          {children}
        </span>
      ))}
    </span>
  );
}
