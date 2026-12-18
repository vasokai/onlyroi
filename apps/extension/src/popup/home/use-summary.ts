import {
  computeByFirm,
  computeNetCurve,
  computeOverview,
  computePassRates,
  type FirmSummary,
  type NetPoint,
  type Overview,
  type PassRates,
} from '@onlyroi/core';
import type { FirmStatus } from '@onlyroi/dashboard';
import { useEffect, useState } from 'react';
import { dashboardSource } from '../../data/dashboard-source';

export interface Summary {
  overview: Overview;
  passRates: PassRates;
  curve: NetPoint[];
  byFirm: ReadonlyMap<string, FirmSummary>;
  firms: FirmStatus[];
}

/** `undefined` while loading, `null` if the results could not be read. */
export function useSummary(): Summary | null | undefined {
  const [summary, setSummary] = useState<Summary | null>();
  useEffect(() => {
    const load = async () => {
      try {
        const { dataset, firms } = await dashboardSource.load();
        setSummary({
          overview: computeOverview(dataset),
          passRates: computePassRates(dataset),
          curve: computeNetCurve(dataset),
          byFirm: new Map(computeByFirm(dataset).map((row) => [row.firm, row])),
          firms,
        });
      } catch {
        setSummary(null);
      }
    };
    void load();
    return dashboardSource.subscribe(() => void load());
  }, []);
  return summary;
}
