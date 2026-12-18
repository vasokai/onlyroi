import type { Dataset } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { SAMPLE_DATASET } from '../showcase/sample-dataset';
import {
  firmCertificate,
  payingFirms,
  payoutCertificate,
  standingOf,
  traderCertificate,
  type CertificateSigner,
} from './certificate-figures';

const SIGNER: CertificateSigner = {
  trader: { name: 'samplefx', role: 'Intraday trader', photo: null },
  profileUrl: null,
  site: 'onlyroi.app',
};
const TRADEIFY = { name: 'Tradeify', logo: 'data:image/png;base64,AA' };

// The sample trader's whole year as if it were at one firm, which is what these figures are worked from.
const ONE_FIRM: Dataset = {
  ...SAMPLE_DATASET,
  challenges: SAMPLE_DATASET.challenges.map((row) => ({ ...row, firm: 'tradeify' })),
  payouts: SAMPLE_DATASET.payouts.map((row) => ({ ...row, firm: 'tradeify' })),
};

const withFeeSource = (source: 'user' | 'estimate' | 'unknown'): Dataset => ({
  ...ONE_FIRM,
  challenges: ONE_FIRM.challenges.map((challenge, index) =>
    index === 0 ? { ...challenge, feeSource: source } : challenge,
  ),
});

// The sample again under another firm's name, with every id made its own and a tenth of the payouts.
const elsewhere = (firm: string, share: number): Dataset => ({
  challenges: ONE_FIRM.challenges.map((row) => ({ ...row, firm, id: `${firm}-${row.id}` })),
  accounts: [],
  payouts: ONE_FIRM.payouts.map((row) => ({
    ...row,
    firm,
    id: `${firm}-${row.id}`,
    listedAmount: row.listedAmount * share,
  })),
  trades: [],
});
const together = (...parts: Dataset[]): Dataset => ({
  challenges: parts.flatMap((part) => part.challenges),
  accounts: parts.flatMap((part) => part.accounts),
  payouts: parts.flatMap((part) => part.payouts),
  trades: [],
});

describe('standingOf', () => {
  it('works the return out, and names the finish it has earned', () => {
    expect(standingOf(ONE_FIRM)).toEqual({
      tier: 'champion',
      result: { multiple: '5.3x', roi: '437.5%', netProfit: '+$9,344.50', gain: true, totalFees: '$2,136.00' },
    });
  });

  it('counts a fee the trader entered where the firm gave none', () => {
    expect(standingOf(withFeeSource('user')).result?.multiple).toBe('5.3x');
  });

  it('gives no return and no finish when a fee is an assumed list price or still missing', () => {
    const none = { result: null, tier: 'plain' };
    expect(standingOf(withFeeSource('estimate'))).toEqual(none);
    expect(standingOf(withFeeSource('unknown'))).toEqual(none);
    expect(standingOf({ ...ONE_FIRM, challenges: [] })).toEqual(none);
  });
});

describe('firm certificates', () => {
  it('names one payout by what was received and the day it was paid', () => {
    const payout = ONE_FIRM.payouts.at(-1);
    if (!payout) throw new Error('the sample has no payout');
    expect(payoutCertificate(ONE_FIRM, payout, TRADEIFY, SIGNER)).toMatchObject({
      about: 'firm',
      label: 'Payout received',
      amount: '$450.00',
      detail: '9 December 2026',
      tier: 'champion',
    });
  });

  it('sums everything a firm paid, and still shows the amount when the return cannot be given', () => {
    expect(firmCertificate(ONE_FIRM, 'tradeify', TRADEIFY, SIGNER)).toMatchObject({
      label: 'Total payouts',
      amount: '$11,480.50',
      detail: null,
    });
    expect(firmCertificate(withFeeSource('estimate'), 'tradeify', TRADEIFY, SIGNER)).toMatchObject({
      amount: '$11,480.50',
      result: null,
      tier: 'plain',
    });
  });
});

describe('the trader certificate', () => {
  const faces = new Map(['tradeify', 'b', 'c', 'd', 'e'].map((slug) => [slug, { name: slug, logo: `logo:${slug}` }]));

  it('sums the whole account and says how many firms paid', () => {
    expect(traderCertificate(ONE_FIRM, faces, SIGNER)).toMatchObject({
      about: 'trader',
      amount: '$11,480.50',
      tier: 'champion',
      firms: { logos: ['logo:tradeify'], count: 1, caption: '1 firm' },
    });
  });

  it('shows the four firms that paid most, the best first, and counts the rest', () => {
    const all = together(elsewhere('e', 0.1), ONE_FIRM, elsewhere('b', 0.5), elsewhere('c', 0.4), elsewhere('d', 0.3));
    expect(payingFirms(all)).toEqual(['tradeify', 'b', 'c', 'd', 'e']);
    expect(traderCertificate(all, faces, SIGNER).firms).toEqual({
      logos: ['logo:tradeify', 'logo:b', 'logo:c', 'logo:d'],
      count: 5,
      caption: 'Top 4 of 5 firms',
    });
  });
});
