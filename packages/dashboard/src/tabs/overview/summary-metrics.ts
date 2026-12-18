import type { Overview, UnitEconomics } from '@onlyroi/core';
import { COPY } from '../../copy';
import { formatMoney, formatSignedMoney } from '../../format/money';
import { formatPercent } from '../../format/number';
import type { Metric } from '../../shared/metric';
import { toneOf } from '../../shared/tone';

const text = COPY.overview;
const signed = (label: string, value: number | null): Metric =>
  value === null ? { label, value: COPY.none } : { label, value: formatSignedMoney(value), tone: toneOf(value) };

/** The figures a trader looks for first, each with a word on what it means. */
export function summaryMetrics(overview: Overview, economics: UnitEconomics, openFees: number): Metric[] {
  const tips = text.tips;
  const warning = openFees > 0 ? COPY.gaps.incomplete(openFees) : undefined;
  return [
    {
      label: text.payouts,
      value: formatMoney(overview.payoutsReceived),
      detail: text.count(overview.payoutCount),
      tip: tips.payouts,
    },
    { ...signed(text.net, overview.net), tip: tips.net, warning },
    { label: text.roi, value: formatPercent(overview.roi), tone: toneOf(overview.net), tip: tips.roi, warning },
    {
      label: text.fees,
      value: formatMoney(overview.feesPaid),
      detail: text.count(overview.challengeCount),
      warning,
      tip: overview.feesUnknownCount ? `${tips.fees} ${text.feesUnknown(overview.feesUnknownCount)}` : tips.fees,
    },
    { ...signed(text.netPer30Days, economics.netPer30Days), tip: tips.netPer30Days },
  ];
}
