import { firmLayout } from './firm-layout';
import { frame } from './frame';
import { metalDefs } from './metal';
import type { Certificate, CertificateFonts } from './model';
import { gradient } from './pieces';
import type { CertificateShape } from './shapes';
import { sheetOf } from './sheet';
import { TIER_LOOKS } from './tiers';
import { traderLayout } from './trader-layout';

/** A font the SVG carries with it: an image of an SVG cannot reach the page's own fonts. */
const fontFace = (family: string, url: string, weight: string, style = 'normal') =>
  `@font-face{font-family:'${family}';src:url('${url}');font-weight:${weight};font-style:${style};font-stretch:75% 125%}`;

// A font is named in `style`, never as an attribute: this rule for all text would win over an attribute.
const styles = (fonts: CertificateFonts) =>
  `<style>${fontFace('Sans', fonts.sans, '100 900')}${fontFace('Logo', fonts.logo, '100 900', 'italic')}${fontFace('Score', fonts.score, '400')}text{font-family:'Sans',sans-serif}</style>`;

// The wordmark is the brand's own green whatever the tier.
const BRAND = gradient(
  'accent',
  [
    [0, '#31f7a3'],
    [0.6, '#07e88a'],
    [1, '#00bb6c'],
  ],
  0,
  1,
);

/**
 * A certificate as an SVG document, dressed in the finish its return has earned. It is the whole design in
 * one place: a browser turns it into a PNG for the trader.
 */
export function renderCertificate(certificate: Certificate, shape: CertificateShape, fonts: CertificateFonts): string {
  const sheet = sheetOf(shape);
  const look = TIER_LOOKS[certificate.tier];
  const card = frame(look, sheet.width, sheet.height);
  const tile = gradient(
    'tile',
    [
      [0, look.light],
      [0.6, look.main],
      [1, look.deep],
    ],
    0,
    1,
  );
  const body =
    certificate.about === 'trader' ? traderLayout(certificate, sheet, look) : firmLayout(certificate, sheet, look);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${sheet.width}" height="${sheet.height}" viewBox="0 0 ${sheet.width} ${sheet.height}">` +
    `<defs>${BRAND}${tile}${card.defs}${metalDefs(look)}${styles(fonts)}</defs>` +
    card.drawn +
    body +
    `</svg>`
  );
}
