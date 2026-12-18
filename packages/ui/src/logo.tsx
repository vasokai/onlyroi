import { cn } from './cn';

const BRAND = { label: 'Only ROI', first: 'O', rest: 'NLY', word2: 'ROI' } as const;

// Every length is in em so the mark scales from the font size set by className.
export function Logo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label={BRAND.label}
      className={cn(
        'isolate inline-flex items-baseline font-logo leading-[.9] font-black tracking-[-.03em] whitespace-nowrap uppercase italic font-stretch-expanded',
        className,
      )}
    >
      <span aria-hidden="true" className="pr-[.04em] text-white text-shadow-[0_0_.12em_rgb(7_232_138/.3)]">
        <span className="relative inline-block">
          {BRAND.first}
          {/* 51% is the middle of the capital in this font's line box, not of the box itself. */}
          <span className="absolute top-[51%] left-1/2 h-[.1em] w-[128%] -translate-x-1/2 -translate-y-1/2 -rotate-[40deg] rounded-[.02em] bg-accent shadow-[0_0_0_.035em_var(--color-ground),0_0_.2em_rgb(7_232_138/.6)]" />
        </span>
        {BRAND.rest}
      </span>
      <span
        aria-hidden="true"
        className="relative ml-[.08em] pt-[.04em] pr-[.14em] pb-[.02em] pl-[.12em] text-on-accent before:absolute before:top-[-.02em] before:right-[-.02em] before:bottom-[-.04em] before:left-0 before:-z-1 before:skew-x-[-14deg] before:rounded-[.04em] before:bg-linear-to-b before:from-accent-hover before:via-accent before:via-60% before:to-accent-deep before:shadow-[0_0_.25em_rgb(7_232_138/.55),0_0_.8em_rgb(7_232_138/.25)]"
      >
        {BRAND.word2}
      </span>
    </span>
  );
}
