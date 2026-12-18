import type { UnitEconomics } from '@onlyroi/core';
import { COPY } from '../../copy';
import { formatMoney, formatSignedMoney } from '../../format/money';
import { formatCount, formatDecimal } from '../../format/number';
import type { Metric } from '../../shared/metric';
import { toneOf } from '../../shared/tone';

const text = COPY.overview.economics;
const money = (value: number | null) => (value === null ? COPY.none : formatMoney(value));
const signed = (label: string, value: number | null, tip: string): Metric =>
  value === null
    ? { label, value: COPY.none, tip }
    : { label, value: formatSignedMoney(value), tone: toneOf(value), tip };

export interface MetricGroup {
  title: string;
  metrics: Metric[];
}

export function economicsGroups(economics: UnitEconomics): MetricGroup[] {
  const { labels, tips } = text;
  return [
    {
      title: text.perChallenge,
      metrics: [
        { label: labels.averageFee, value: money(economics.averageFee), tip: tips.averageFee },
        { label: labels.payoutPerChallenge, value: money(economics.payoutPerChallenge), tip: tips.payoutPerChallenge },
        signed(labels.netPerChallenge, economics.netPerChallenge, tips.netPerChallenge),
      ],
    },
    {
      title: text.perFunded,
      metrics: [
        { label: labels.costPerFunded, value: money(economics.costPerFunded), tip: tips.costPerFunded },
        { label: labels.payoutPerFunded, value: money(economics.payoutPerFunded), tip: tips.payoutPerFunded },
      ],
    },
    {
      title: text.payoutsAndPace,
      metrics: [
        { label: labels.averagePayout, value: money(economics.averagePayout), tip: tips.averagePayout },
        { label: labels.largestPayout, value: money(economics.largestPayout), tip: tips.largestPayout },
        signed(labels.netPer30Days, economics.netPer30Days, tips.netPer30Days),
        {
          label: labels.challengesPerPayout,
          value: formatDecimal(economics.challengesPerPayout),
          tip: tips.challengesPerPayout,
        },
        {
          label: labels.daysTracked,
          value: economics.daysTracked === null ? COPY.none : formatCount(economics.daysTracked),
          tip: tips.daysTracked,
        },
      ],
    },
  ];
}
