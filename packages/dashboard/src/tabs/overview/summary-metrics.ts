import type { Overview, UnitEconomics } from '@onlyroi/core';
import { COPY } from '../../copy';
import { formatMoney, formatSignedMoney } from '../../format/money';
import { formatPercent } from '../../format/number';
import type { Metric } from '../../shared/metric';
import { returnScore } from '../../profile/score/return-score';
import { toneOf } from '../../shared/tone';

const text = COPY.overview;
const signed = (label: string, value: number | null): Metric =>
  value === null ? { label, value: COPY.none } : { label, value: formatSignedMoney(value), tone: toneOf(value) };

const multipleDetail = ({ roi, payoutsReceived, feesPaid }: Overview) =>
  roi === null ? undefined : text.multiple(COPY.profile.score.value(returnScore(payoutsReceived / feesPaid).tenths));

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
    {
      ...signed(text.net, overview.net),
      detail: overview.roi === null ? undefined : text.share(formatPercent(overview.roi)),
      tip: tips.net,
      warning,
    },
    {
      label: text.roi,
      value: formatPercent(overview.roi),
      detail: multipleDetail(overview),
      tone: toneOf(overview.net),
      tip: tips.roi,
      warning,
    },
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
