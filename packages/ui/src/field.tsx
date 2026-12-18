import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react';
import { cn } from './cn';
import { FIELD_CLASS } from './control';

interface Labelled {
  label: string;
}

/** A bare input, for where the name is given by `aria-label` or a table header instead of a visible label. */
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(FIELD_CLASS, className)} {...props} />;
}

export function TextField({ label, className, ...props }: InputHTMLAttributes<HTMLInputElement> & Labelled) {
  return (
    <label className="flex flex-col gap-1 text-xs text-ink-muted">
      {label}
      <Input className={className} {...props} />
    </label>
  );
}

export function SelectField({ label, className, ...props }: SelectHTMLAttributes<HTMLSelectElement> & Labelled) {
  return (
    <label className="flex flex-col gap-1 text-xs text-ink-muted">
      {label}
      <select className={cn(FIELD_CLASS, className)} {...props} />
    </label>
  );
}
