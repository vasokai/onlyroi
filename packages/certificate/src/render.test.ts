import { describe, expect, it } from 'vitest';
import { fitSize } from './fit';
import type { FirmCertificate, TraderCertificate } from './model';
import { renderCertificate } from './render';
import { CERTIFICATE_SHAPES, SHAPES } from './shapes';
import { CERTIFICATE_TIERS, TIER_LOOKS } from './tiers';

const FONTS = {
  sans: 'data:font/woff2;base64,AA',
  logo: 'data:font/woff2;base64,AA',
  score: 'data:font/woff2;base64,AA',
};

const certificate = (change: Partial<FirmCertificate> = {}): FirmCertificate => ({
  about: 'firm',
  tier: 'emerald',
  label: 'Payout received',
  amount: '$420.30',
  detail: '11 December 2026',
  firm: { name: 'Tradeify', logo: null },
  trader: { name: 'samplefx', role: 'Intraday trader', photo: null },
  result: { multiple: '4.6x', roi: '362.1%', netProfit: '+$7,697.20', gain: true, totalFees: '$2,125.50' },
  profileUrl: null,
  site: 'onlyroi.app',
  ...change,
});

describe('renderCertificate', () => {
  it('draws each shape at its own size', () => {
    for (const shape of SHAPES) {
      const { width, height } = CERTIFICATE_SHAPES[shape];
      expect(renderCertificate(certificate(), shape, FONTS)).toContain(`viewBox="0 0 ${width} ${height}"`);
    }
  });

  it('says what it was given, and nothing it was not', () => {
    const drawn = renderCertificate(certificate(), 'post', FONTS);
    for (const said of [
      'PAYOUT RECEIVED',
      '$420.30',
      '11 December 2026',
      'Tradeify',
      'samplefx',
      '4.6x',
      '+$7,697.20',
    ]) {
      expect(drawn).toContain(said);
    }
    const bare = renderCertificate(certificate({ result: null, detail: null }), 'post', FONTS);
    expect(bare).not.toContain('NET PROFIT');
    expect(bare).not.toContain('4.6x');
  });

  it('strokes the O in the accent, not through a gradient that a line cannot carry', () => {
    expect(renderCertificate(certificate(), 'post', FONTS)).toMatch(/<line[^>]+stroke="#07e88a"/);
  });

  it('dresses every tier, and sets the big numbers in that tier’s metal', () => {
    for (const tier of CERTIFICATE_TIERS) {
      const drawn = renderCertificate(certificate({ tier }), 'post', FONTS);
      expect(drawn).toContain('fill="url(#face)"');
      expect(drawn).toContain(TIER_LOOKS[tier].main);
    }
  });

  it('gives the top tiers a frame the lower ones have not earned', () => {
    expect(renderCertificate(certificate({ tier: 'bronze' }), 'post', FONTS)).not.toContain('url(#mark)');
    expect(renderCertificate(certificate({ tier: 'prism' }), 'post', FONTS)).toContain('url(#mark)');
  });

  it('puts the trader at the centre of their own certificate, over the firms that paid', () => {
    const trader: TraderCertificate = {
      about: 'trader',
      tier: 'emerald',
      label: 'Total payouts',
      amount: '$9,822.70',
      detail: null,
      trader: { name: 'samplefx', role: 'Intraday trader', photo: null },
      result: { multiple: '4.6x', roi: '362.1%', netProfit: '+$7,697.20', gain: true, totalFees: '$2,125.50' },
      firms: { logos: ['data:image/png;base64,AA', 'data:image/png;base64,AA'], count: 6, caption: 'Top 2 of 6 firms' },
      profileUrl: null,
      site: 'onlyroi.app',
    };
    const drawn = renderCertificate(trader, 'square', FONTS);
    for (const said of ['samplefx', 'TOTAL PAYOUTS', '$9,822.70', '4.6x', 'ROI', 'Top 2 of 6 firms']) {
      expect(drawn).toContain(said);
    }
    expect(drawn.match(/id="paid-by-/g)).toHaveLength(2);
  });

  it('carries a code only when there is a profile for it to lead to', () => {
    expect(renderCertificate(certificate(), 'post', FONTS)).not.toContain('<circle');
    expect(renderCertificate(certificate({ profileUrl: 'https://onlyroi.app/samplefx' }), 'post', FONTS)).toContain(
      '<circle',
    );
  });

  it('keeps a name from breaking the document', () => {
    const drawn = renderCertificate(certificate({ firm: { name: 'A <b> & "C"', logo: null } }), 'square', FONTS);
    expect(drawn).toContain('A &lt;b&gt; &amp; &quot;C&quot;');
    expect(drawn).not.toContain('<b>');
  });
});

describe('fitSize', () => {
  it('shrinks a long amount to the width it has, and never grows past the largest size', () => {
    expect(fitSize('$420.30', 912, 210, 0.6)).toBe(210);
    expect(fitSize('$1,234,567.89', 912, 210, 0.6)).toBe(116);
  });
});
