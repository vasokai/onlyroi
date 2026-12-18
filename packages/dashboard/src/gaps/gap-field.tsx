import { cn, Input } from '@onlyroi/ui';

interface GapFieldProps {
  label: string;
  value: string;
  placeholder: string;
  /** What stands in front of the value, such as a currency sign. */
  prefix?: string | null;
  inputMode: 'decimal' | 'text';
  invalid?: boolean;
  className?: string;
  onChange(value: string): void;
  onEnter(): void;
}

/** The box a missing value is typed into. What happens to the value is up to whoever uses it. */
export function GapField({
  label,
  value,
  placeholder,
  prefix,
  inputMode,
  invalid = false,
  className,
  onChange,
  onEnter,
}: GapFieldProps) {
  return (
    <span className={cn('relative block', className)}>
      {prefix ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-ink-muted"
        >
          {prefix}
        </span>
      ) : null}
      <Input
        aria-label={label}
        aria-invalid={invalid || undefined}
        inputMode={inputMode}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') onEnter();
        }}
        className={cn(
          'h-9 w-full aria-invalid:border-loss/70',
          inputMode === 'decimal' && 'text-right tabular-nums',
          prefix && 'pl-7',
        )}
      />
    </span>
  );
}
