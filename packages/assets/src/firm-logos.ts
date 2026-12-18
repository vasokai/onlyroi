import { addressOf } from './address-of';
import alphaCapital from './firm-logos/alpha-capital.png';
import blueguardian from './firm-logos/blueguardian.png';
import breakout from './firm-logos/breakout.png';
import e8markets from './firm-logos/e8markets.png';
import ftmo from './firm-logos/ftmo.png';
import fundednext from './firm-logos/fundednext.png';
import fundedtradermarkets from './firm-logos/fundedtradermarkets.png';
import maven from './firm-logos/maven.png';
import myfundedperps from './firm-logos/myfundedperps.png';
import the5ers from './firm-logos/the5ers.png';
import tradeify from './firm-logos/tradeify.png';
import vestMarkets from './firm-logos/vest-markets.png';
import { UNRELEASED_LOGOS } from './unreleased-logos';

// A firm's logo is the file named after it in ./firm-logos, listed here; the test fails for a file left out.
const FILES = {
  ...UNRELEASED_LOGOS,
  'alpha-capital': alphaCapital,
  blueguardian,
  breakout,
  e8markets,
  ftmo,
  fundednext,
  fundedtradermarkets,
  maven,
  myfundedperps,
  the5ers,
  tradeify,
  'vest-markets': vestMarkets,
};

/** Each firm's own site icon, by its slug. A firm without one falls back to its initial. */
export const FIRM_LOGOS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(FILES).map(([slug, file]) => [slug, addressOf(file)]),
);
