import { useId } from 'react';
import { cn } from './cn';

// The capital O of the wordmark with its stroke, on the green tile. The same drawing as assets/icon.svg.
const LETTER =
  'M476 -12Q343 -12 248.5 23.0Q154 58 103.5 124.0Q53 190 53 283Q53 362 78.5 429.5Q104 497 150 548Q195 598 257.5 631.5Q320 665 396.5 682.5Q473 700 561 700Q694 700 788.5 664.5Q883 629 933.5 563.0Q984 497 984 403Q984 323 957.5 254.5Q931 186 883 135Q838 87 776.0 54.0Q714 21 638.0 4.5Q562 -12 476 -12ZM486 159Q533 159 573.0 171.5Q613 184 644.5 207.5Q676 231 696.0 263.0Q716 295 722 333Q724 346 725.5 355.0Q727 364 727.5 370.0Q728 376 728.5 380.5Q729 385 729 389Q729 431 708.0 462.5Q687 494 647.0 511.5Q607 529 551 529Q504 529 464.0 516.5Q424 504 393.0 481.0Q362 458 342.0 426.5Q322 395 316 357Q314 344 312.5 335.0Q311 326 310.5 319.5Q310 313 309.5 309.0Q309 305 309 301Q309 259 330.0 227.0Q351 195 390.5 177.0Q430 159 486 159Z';

/** The square mark, for where the wordmark does not fit. */
export function LogoMark({ className }: { className?: string }) {
  const tile = useId();
  const gap = useId();
  return (
    <svg role="img" aria-label="Only ROI" viewBox="0 0 128 128" className={cn('size-9 flex-none', className)}>
      <defs>
        <linearGradient id={tile} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-accent-hover)" />
          <stop offset=".6" stopColor="var(--color-accent)" />
          <stop offset="1" stopColor="var(--color-accent-deep)" />
        </linearGradient>
        <mask id={gap}>
          <rect width="128" height="128" fill="#fff" />
          <rect x="-64.3" y="-8" width="128.6" height="16" rx="3" transform="translate(64 64) rotate(-40)" />
        </mask>
      </defs>
      <rect width="128" height="128" rx="28" fill={`url(#${tile})`} />
      <g mask={`url(#${gap})`}>
        <path
          fill="var(--color-on-accent)"
          transform="translate(64 64) scale(.0947 -.0947) translate(-518.5 -344)"
          d={LETTER}
        />
      </g>
      <rect
        x="-61"
        y="-4.7"
        width="122"
        height="9.4"
        rx="1.9"
        fill="var(--color-on-accent)"
        transform="translate(64 64) rotate(-40)"
      />
    </svg>
  );
}
