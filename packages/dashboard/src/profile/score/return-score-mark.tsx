import { cn, Tooltip, TooltipContent, TooltipTrigger } from '@onlyroi/ui';
import { useState } from 'react';
import { COPY } from '../../copy';
import { returnScore } from './return-score';
import { multipleOf, type ScoreResult } from './score-result';
import { ScoreGlyphs } from './score-glyphs';
import { ScorePanel } from './score-panel';
import { usePointerShine } from './use-pointer-shine';

const text = COPY.profile.score;

interface ReturnScoreMarkProps {
  result: ScoreResult;
  className?: string;
}

export function ReturnScoreMark({ result, className }: ReturnScoreMarkProps) {
  const [open, setOpen] = useState(false);
  const shine = usePointerShine<HTMLSpanElement>();
  const score = returnScore(multipleOf(result));
  const name = text.tiers[score.tier.finish];
  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={text.label(text.value(score.tenths), name)}
            onClick={() => setOpen(true)}
            onPointerMove={shine.onPointerMove}
            onPointerLeave={shine.onPointerLeave}
            className={cn(
              'cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-hover',
              className,
            )}
          >
            <ScoreGlyphs ref={shine.ref} finish={score.tier.finish} tenths={score.tenths} />
          </button>
        </TooltipTrigger>
        <TooltipContent>{text.hint(name)}</TooltipContent>
      </Tooltip>
      {open ? <ScorePanel result={result} score={score} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
