import { createContext, useContext, type ReactNode } from 'react';
import type { DashboardSource } from './types';

const SourceContext = createContext<DashboardSource | null>(null);

export function SourceProvider({ source, children }: { source: DashboardSource; children: ReactNode }) {
  return <SourceContext value={source}>{children}</SourceContext>;
}

export function useSource(): DashboardSource {
  const source = useContext(SourceContext);
  if (!source) throw new Error('useSource must be used inside SourceProvider');
  return source;
}
