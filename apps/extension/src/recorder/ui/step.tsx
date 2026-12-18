import { Card } from '@onlyroi/ui';
import type { ReactNode } from 'react';
import { RECORDER_COPY } from '../copy';

interface StepProps {
  number: number;
  title: string;
  body?: string;
  children: ReactNode;
}

export function Step({ number, title, body, children }: StepProps) {
  return (
    <Card boxed className="flex flex-col gap-4 p-5">
      <header className="flex flex-col gap-1">
        <p className="text-xs font-medium tracking-[.08em] text-accent uppercase">
          {RECORDER_COPY.steps.label(number)}
        </p>
        <h2 className="text-[17px] font-semibold tracking-[-.02em] text-ink">{title}</h2>
        {body ? <p className="text-sm text-ink-muted">{body}</p> : null}
      </header>
      {children}
    </Card>
  );
}
