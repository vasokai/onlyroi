import type { FirmMeta } from '../contract/firm-meta';
import { tradeifyMeta } from './tradeify/meta';
import { alphaCapitalMeta } from './alpha-capital/meta';
import { fundednextMeta } from './fundednext/meta';
import { myfundedperpsMeta } from './myfundedperps/meta';
import { vestMarketsMeta } from './vest-markets/meta';
import { blueguardianMeta } from './blueguardian/meta';
import { e8marketsMeta } from './e8markets/meta';
import { fundedTraderMarketsMeta } from './fundedtradermarkets/meta';
import { ftmoMeta } from './ftmo/meta';
import { the5ersMeta } from './the5ers/meta';
import { mavenMeta } from './maven/meta';
import { breakoutMeta } from './breakout/meta';
import { OFFERS_UNRELEASED } from './held-back';
import { UNRELEASED } from './unreleased';

// Adding a firm is a folder beside these plus a line here, in collectors.ts and in translators.ts.
const RELEASED: readonly FirmMeta[] = [
  tradeifyMeta,
  alphaCapitalMeta,
  fundednextMeta,
  myfundedperpsMeta,
  vestMarketsMeta,
  blueguardianMeta,
  e8marketsMeta,
  fundedTraderMarketsMeta,
  ftmoMeta,
  the5ersMeta,
  mavenMeta,
  breakoutMeta,
];

/** Every firm there is an importer for. */
export const BUILT_FIRM_METAS: readonly FirmMeta[] = [...RELEASED, ...UNRELEASED.map((firm) => firm.meta)];

/** Every firm on offer. */
export const FIRM_METAS: readonly FirmMeta[] = OFFERS_UNRELEASED ? BUILT_FIRM_METAS : RELEASED;

export function findFirmMeta(slug: string): FirmMeta | undefined {
  return FIRM_METAS.find((meta) => meta.slug === slug);
}
