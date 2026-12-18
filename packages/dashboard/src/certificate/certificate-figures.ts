import type { CertificateReturn, CertificateTier, FirmCertificate, TraderCertificate } from '@onlyroi/certificate';
import { computeByFirm, computeOverview, payoutValue, type Dataset, type FeeSource, type Payout } from '@onlyroi/core';
import { COPY } from '../copy';
import { formatMoney, formatSignedMoney } from '../format/money';
import { formatPercent } from '../format/number';
import { returnScore } from '../profile/score/return-score';

const LONG_DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
// A certificate has room for this many firms' marks; the rest are counted beside them.
const FIRMS_SHOWN = 4;

/** Who a certificate is signed by and where it leads: the same on every certificate a trader makes. */
export type CertificateSigner = Pick<FirmCertificate, 'trader' | 'profileUrl' | 'site'>;
export interface FirmFace {
  name: string;
  logo: string | null;
}

// A fee the firm reported, or one the trader entered because the firm gave none: both are what was paid.
const KNOWN_FEES: readonly FeeSource[] = ['firm', 'user'];

const atFirm = (dataset: Dataset, firm: string): Dataset => ({
  challenges: dataset.challenges.filter((challenge) => challenge.firm === firm),
  accounts: dataset.accounts.filter((account) => account.firm === firm),
  payouts: dataset.payouts.filter((payout) => payout.firm === firm),
  trades: [],
});

interface Standing {
  result: CertificateReturn | null;
  tier: CertificateTier;
}

/**
 * What a set of results came to, and the finish that return has earned. Both are given only when every fee is
 * known: a return worked out from a list price we assumed, or with a fee still missing, would be a guess.
 */
export function standingOf(dataset: Dataset): Standing {
  const none: Standing = { result: null, tier: 'plain' };
  if (dataset.challenges.length === 0) return none;
  if (dataset.challenges.some((challenge) => !KNOWN_FEES.includes(challenge.feeSource))) return none;
  const overview = computeOverview(dataset);
  if (overview.feesPaid <= 0 || overview.roi === null) return none;
  const score = returnScore(overview.payoutsReceived / overview.feesPaid);
  return {
    tier: score.tier.finish,
    result: {
      multiple: COPY.certificate.multiple((score.tenths / 10).toFixed(1)),
      roi: formatPercent(overview.roi),
      netProfit: formatSignedMoney(overview.net),
      gain: overview.net >= 0,
      totalFees: formatMoney(overview.feesPaid),
    },
  };
}

/** One payout the firm made, as a certificate dressed in what that firm's results have earned. */
export function payoutCertificate(
  dataset: Dataset,
  payout: Payout,
  firm: FirmFace,
  signer: CertificateSigner,
): FirmCertificate {
  return {
    ...signer,
    ...standingOf(atFirm(dataset, payout.firm)),
    about: 'firm',
    firm,
    label: COPY.certificate.payout,
    amount: formatMoney(payoutValue(payout)),
    detail: payout.requestedAt ? LONG_DAY.format(new Date(payout.requestedAt)) : null,
  };
}

/** Everything a firm has paid, as a certificate. */
export function firmCertificate(
  dataset: Dataset,
  slug: string,
  firm: FirmFace,
  signer: CertificateSigner,
): FirmCertificate {
  const own = atFirm(dataset, slug);
  return {
    ...signer,
    ...standingOf(own),
    about: 'firm',
    firm,
    label: COPY.certificate.total,
    amount: formatMoney(computeOverview(own).payoutsReceived),
    detail: null,
  };
}

/** The firms that have paid, the one that paid most first. */
export const payingFirms = (dataset: Dataset): string[] =>
  computeByFirm(dataset)
    .filter((summary) => summary.overview.payoutsReceived > 0)
    .sort((a, b) => b.overview.payoutsReceived - a.overview.payoutsReceived)
    .map((summary) => summary.firm);

/** The trader's whole account, across every firm, as a certificate. */
export function traderCertificate(
  dataset: Dataset,
  faces: ReadonlyMap<string, FirmFace>,
  signer: CertificateSigner,
): TraderCertificate {
  const paying = payingFirms(dataset);
  const logos = paying.slice(0, FIRMS_SHOWN).flatMap((slug) => faces.get(slug)?.logo ?? []);
  return {
    ...signer,
    ...standingOf(dataset),
    about: 'trader',
    label: COPY.certificate.total,
    amount: formatMoney(computeOverview(dataset).payoutsReceived),
    detail: null,
    firms: {
      logos,
      count: paying.length,
      caption:
        paying.length > FIRMS_SHOWN
          ? COPY.certificate.topFirms(FIRMS_SHOWN, paying.length)
          : COPY.certificate.firmCount(paying.length),
    },
  };
}
