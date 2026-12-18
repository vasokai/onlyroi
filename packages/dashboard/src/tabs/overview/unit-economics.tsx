import type { UnitEconomics as Economics } from '@onlyroi/core';
import { useMemo } from 'react';
import { COPY } from '../../copy';
import { MetricRows } from '../../shared/metric-rows';
import { economicsGroups } from './economics-groups';

export function UnitEconomics({ economics }: { economics: Economics }) {
  const groups = useMemo(() => economicsGroups(economics), [economics]);
  return (
    <div className="flex flex-col gap-5">
      {groups.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h3 className="pb-2 text-sm font-medium text-ink">{group.title}</h3>
          <MetricRows metrics={group.metrics} />
        </section>
      ))}
    </div>
  );
}
