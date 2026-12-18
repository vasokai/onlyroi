import { cn } from '@onlyroi/ui';
import type { Ref } from 'react';
import { COPY } from '../../copy';
import { ScoreStack } from './score-stack';
import type { ScoreFinish } from './score-tiers';

interface ScoreGlyphsProps {
  finish: ScoreFinish;
  tenths: number;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
}

/** The score drawn in a tier's finish; decorative, so whatever holds it names it. */
export function ScoreGlyphs({ finish, tenths, className, ref }: ScoreGlyphsProps) {
  return (
    <span ref={ref} aria-hidden="true" data-finish={finish} className={cn('return-score', className)}>
      <ScoreStack part="number">{COPY.profile.score.value(tenths)}</ScoreStack>
      <ScoreStack part="x">{COPY.profile.score.x}</ScoreStack>
    </span>
  );
}
