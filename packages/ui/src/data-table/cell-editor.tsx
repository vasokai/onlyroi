'use client';

import { useState, type KeyboardEvent } from 'react';
import { cn } from '../cn';

interface CellEditorProps {
  label: string;
  initial: string;
  numeric?: boolean;
  inputMode?: 'decimal' | 'text';
  /** Returns why the text cannot be saved, or nothing once it has been. */
  onCommit(text: string): string | undefined;
  onClose(): void;
}

export function CellEditor({ label, initial, numeric, inputMode = 'text', onCommit, onClose }: CellEditorProps) {
  const [text, setText] = useState(initial);
  const [error, setError] = useState<string>();

  const commit = () => {
    if (text.trim() === initial.trim()) return onClose();
    const problem = onCommit(text);
    if (problem) return setError(problem);
    onClose();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') commit();
    if (event.key === 'Escape') onClose();
  };

  return (
    <input
      autoFocus
      aria-label={label}
      aria-invalid={error ? true : undefined}
      title={error}
      inputMode={inputMode}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        setError(undefined);
      }}
      onFocus={(event) => event.target.select()}
      onBlur={commit}
      onKeyDown={onKeyDown}
      className={cn(
        '-my-1 h-7 w-full min-w-20 rounded bg-white/10 px-2 text-sm text-ink outline-2 outline-accent-hover',
        numeric && 'text-right tabular-nums',
        error && 'outline-loss',
      )}
    />
  );
}
