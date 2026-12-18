import type { FirmTranslator } from '../contract/importer';
import { tradeifyTranslator } from './tradeify/translate';
import { alphaCapitalTranslator } from './alpha-capital/translate';
import { fundednextTranslator } from './fundednext/translate';
import { myfundedperpsTranslator } from './myfundedperps/translate';
import { vestMarketsTranslator } from './vest-markets/translate';
import { blueguardianTranslator } from './blueguardian/translate';
import { e8marketsTranslator } from './e8markets/translate';
import { fundedTraderMarketsTranslator } from './fundedtradermarkets/translate';
import { ftmoTranslator } from './ftmo/translate';
import { the5ersTranslator } from './the5ers/translate';
import { mavenTranslator } from './maven/translate';
import { breakoutTranslator } from './breakout/translate';
import { UNRELEASED } from './unreleased';

export const TRANSLATORS: readonly FirmTranslator[] = [
  tradeifyTranslator,
  alphaCapitalTranslator,
  fundednextTranslator,
  myfundedperpsTranslator,
  vestMarketsTranslator,
  blueguardianTranslator,
  e8marketsTranslator,
  fundedTraderMarketsTranslator,
  ftmoTranslator,
  the5ersTranslator,
  mavenTranslator,
  breakoutTranslator,
  ...UNRELEASED.map((firm) => firm.translator),
];
