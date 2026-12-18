'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../cn';
import { CellEditor } from './cell-editor';
import type { CellEdit } from './column';
import { TABLE_COPY } from './copy';

interface EditableCellProps<TRow> {
  row: TRow;
  edit: CellEdit<TRow>;
  numeric?: boolean;
  children: ReactNode;
}

export function EditableCell<TRow>({ row, edit, numeric, children }: EditableCellProps<TRow>) {
  const [editing, setEditing] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);

  // Closing the editor hands focus back to the cell, so Tab carries on from where the user was.
  useEffect(() => {
    if (wasEditing.current && !editing) trigger.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  if (editing) {
    return (
      <CellEditor
        label={edit.label(row)}
        initial={edit.text(row)}
        numeric={numeric}
        inputMode={edit.inputMode}
        onCommit={(text) => edit.commit(row, text)}
        onClose={() => setEditing(false)}
      />
    );
  }
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === 'F2') {
      event.preventDefault();
      setEditing(true);
    }
  };
  return (
    <button
      ref={trigger}
      type="button"
      aria-label={edit.label(row)}
      title={TABLE_COPY.editHint}
      onDoubleClick={() => setEditing(true)}
      onKeyDown={onKeyDown}
      className={cn(
        '-mx-2 -my-1 inline-flex min-h-7 cursor-cell items-center gap-2 rounded px-2 py-1 transition-colors duration-200',
        'hover:bg-white/8 focus-visible:bg-white/8 focus-visible:outline-2 focus-visible:outline-accent-hover',
        numeric && 'justify-end tabular-nums',
      )}
    >
      {children}
    </button>
  );
}
