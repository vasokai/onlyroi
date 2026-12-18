'use client';

import { Button, Dialog, InfoIcon, type ButtonProps } from '@onlyroi/ui';
import { useState } from 'react';
import { HOW_STORAGE_WORKS } from './how-storage-works-copy';

const text = HOW_STORAGE_WORKS;

/** Where the results are kept, walked through for someone who does not know what storage is. */
export function HowStorageWorks({ size, className }: Pick<ButtonProps, 'size' | 'className'>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" size={size} onClick={() => setOpen(true)} className={className}>
        <InfoIcon className={size === 'sm' ? undefined : 'size-4'} />
        {text.open}
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title={text.title} description={text.intro} closeLabel={text.close}>
        <ol className="mt-2 flex flex-col gap-4">
          {text.steps.map((step, index) => (
            <li key={step.title} className="flex gap-3.5">
              <span
                aria-label={text.stepLabel(index + 1)}
                className="grid size-7 flex-none place-items-center rounded-md bg-accent/9 text-[13px] font-semibold text-accent tabular-nums"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-ink">{step.title}</h3>
                <p className="mt-0.5 text-[14.5px] leading-[1.55] text-ink-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-6 border-t border-white/8 pt-5">
          <h3 className="text-[15px] font-semibold text-ink">{text.yours.title}</h3>
          <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-[14.5px] leading-[1.55] text-ink-muted marker:text-accent">
            {text.yours.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
        <Button onClick={() => setOpen(false)} className="mt-6 self-end">
          {text.done}
        </Button>
      </Dialog>
    </>
  );
}
