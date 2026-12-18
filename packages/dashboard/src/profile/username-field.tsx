import { Input } from '@onlyroi/ui';
import { useId } from 'react';
import { COPY } from '../copy';

interface UsernameFieldProps {
  value: string;
  /** Why the name was refused, if it was. */
  problem: string | null;
  onChange(value: string): void;
}

export function UsernameField({ value, problem, onChange }: UsernameFieldProps) {
  const text = COPY.profile.username;
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs text-ink-muted">
        {text.label}
      </label>
      <Input
        id={id}
        value={value}
        autoFocus
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={problem ? true : undefined}
        aria-describedby={`${id}-hint`}
        onChange={(event) => onChange(event.target.value)}
        className="aria-invalid:border-warn/70"
      />
      <p
        id={`${id}-hint`}
        role={problem ? 'alert' : undefined}
        className={problem ? 'text-xs text-warn' : 'text-xs text-ink-dim'}
      >
        {problem ?? text.hint}
      </p>
    </div>
  );
}
