import { roundMoney } from '@onlyroi/core';
import { formatMoney, formatSignedMoney } from '../../format/money';
import type { DayPoint } from './daily-series';

export interface HeadlineWidths {
  net: number;
  gross: number;
  fees: number;
}

/** The net result is payouts less fees, so what was received is the two added back together. */
export const receivedBy = (point: DayPoint) => roundMoney(point.net + point.fees);

const longest = (texts: readonly string[]) => Math.max(0, ...texts.map((text) => text.length));

/** The longest each figure gets anywhere along the curve, in characters. */
export function headlineWidths(series: readonly DayPoint[]): HeadlineWidths {
  return {
    net: longest(series.map((point) => formatSignedMoney(point.net))),
    gross: longest(series.map((point) => formatMoney(receivedBy(point)))),
    fees: longest(series.map((point) => formatMoney(point.fees))),
  };
}
