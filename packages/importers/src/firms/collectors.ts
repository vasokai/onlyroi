import type { FirmCollector } from '../contract/importer';
import { tradeifyCollector } from './tradeify/collect';
import { alphaCapitalCollector } from './alpha-capital/collect';
import { fundednextCollector } from './fundednext/collect';
import { myfundedperpsCollector } from './myfundedperps/collect';
import { vestMarketsCollector } from './vest-markets/collect';
import { blueguardianCollector } from './blueguardian/collect';
import { e8marketsCollector } from './e8markets/collect';
import { fundedTraderMarketsCollector } from './fundedtradermarkets/collect';
import { ftmoCollector } from './ftmo/collect';
import { the5ersCollector } from './the5ers/collect';
import { mavenCollector } from './maven/collect';
import { breakoutCollector } from './breakout/collect';
import { UNRELEASED } from './unreleased';

export const COLLECTORS: readonly FirmCollector[] = [
  tradeifyCollector,
  alphaCapitalCollector,
  fundednextCollector,
  myfundedperpsCollector,
  vestMarketsCollector,
  blueguardianCollector,
  e8marketsCollector,
  fundedTraderMarketsCollector,
  ftmoCollector,
  the5ersCollector,
  mavenCollector,
  breakoutCollector,
  ...UNRELEASED.map((firm) => firm.collector),
];

export function findCollector(slug: string): FirmCollector | undefined {
  return COLLECTORS.find((collector) => collector.meta.slug === slug);
}
