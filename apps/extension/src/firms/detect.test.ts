import { BUILT_FIRM_METAS, FIRM_METAS } from '@onlyroi/importers/firms';
import { describe, expect, it } from 'vitest';
import { firmForUrl } from './detect';

describe('firmForUrl', () => {
  it('recognises a firm dashboard and nothing else', () => {
    expect(firmForUrl('https://app.tradeifyfx.co/dashboard')?.slug).toBe('tradeify');
    expect(firmForUrl('https://next.vestmarkets.com/trade/SOL-PERP')?.slug).toBe('vest-markets');
    expect(firmForUrl('https://tradeifyfx.co/')).toBeUndefined();
    expect(firmForUrl('http://app.tradeifyfx.co/dashboard')).toBeUndefined();
    expect(firmForUrl('https://app.tradeifyfx.co.evil.example/')).toBeUndefined();
    expect(firmForUrl(undefined)).toBeUndefined();
  });

  it('does not recognise a firm that is built but not offered', () => {
    const offered = new Set(FIRM_METAS.map((meta) => meta.slug));
    for (const meta of BUILT_FIRM_METAS) {
      if (!offered.has(meta.slug)) expect(firmForUrl(meta.dashboardUrl)).toBeUndefined();
    }
  });
});
