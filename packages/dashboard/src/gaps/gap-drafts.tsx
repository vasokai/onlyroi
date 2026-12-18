import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

/** What the user has typed and not yet saved, by the row it was typed into. */
export interface GapDrafts {
  values: Readonly<Record<string, string>>;
  count: number;
  /** Gives one text to every row named. */
  set(keys: readonly string[], text: string): void;
  remove(key: string): void;
  clear(): void;
}

const DraftsContext = createContext<GapDrafts | null>(null);

/** Holds the drafts above the window, so closing it by accident loses none of them. */
export function GapDraftsProvider({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<Readonly<Record<string, string>>>({});
  const drafts = useMemo<GapDrafts>(
    () => ({
      values,
      count: Object.keys(values).length,
      set: (keys, text) => setValues((held) => ({ ...held, ...Object.fromEntries(keys.map((key) => [key, text])) })),
      remove: (key) => setValues(({ [key]: _dropped, ...rest }) => rest),
      clear: () => setValues({}),
    }),
    [values],
  );
  return <DraftsContext value={drafts}>{children}</DraftsContext>;
}

export function useGapDrafts(): GapDrafts {
  const drafts = useContext(DraftsContext);
  if (!drafts) throw new Error('useGapDrafts must be used inside GapDraftsProvider');
  return drafts;
}
