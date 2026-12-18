import { fitSize } from './fit';
import { flow, type Block } from './flow';
import { wayToProfile } from './foot';
import { metalText } from './metal';
import type { TraderCertificate } from './model';
import { GROUND, INK, MEDIUM, MUTED, picture, text } from './pieces';
import type { Sheet } from './sheet';
import type { TierLook } from './tiers';
import { wordmark } from './wordmark';

const BRAND = '#07e88a';
const DIGIT_ADVANCE = 0.6;
const CENTRED = 'text-anchor="middle"';

/** The trader's whole account: their picture wearing the score, their name, then the total and what it came to. */
export function traderLayout(certificate: TraderCertificate, sheet: Sheet, look: TierLook): string {
  const { width, k, pad, middle, topLine, foot, code } = sheet;
  const { trader, firms, result } = certificate;

  const top =
    wordmark(pad, topLine, 64 * k, GROUND, BRAND) +
    text(certificate.site, width - pad, topLine - 8 * k, 28 * k, `text-anchor="end" fill="${MUTED}"`);

  // The firms that paid, lowest in the left corner: their marks in a row, then how many there are.
  const logo = 68 * k;
  const firmsRow =
    firms.logos
      .map((href, index) => picture(href, pad + index * (logo + 14 * k), foot - logo, logo, 14 * k, `paid-by-${index}`))
      .join('') +
    text(
      firms.caption,
      pad + firms.logos.length * (logo + 14 * k) + 8 * k,
      foot - logo / 2 + 9 * k,
      26 * k,
      `fill="${MUTED}"`,
    );

  const face = 250 * k;
  const scoreSize = 104 * k;
  const amountSize = fitSize(certificate.amount, width - pad * 2, 196 * k, DIGIT_ADVANCE);
  const blocks: Block[] = [
    {
      // The score hangs over the picture's lower edge, so it takes a little room under it.
      height: face + (result ? scoreSize * 0.42 : 0),
      draw: (y) =>
        (trader.photo
          ? `<circle cx="${middle}" cy="${y + face / 2}" r="${face / 2 + 8 * k}" fill="${look.deep}"/>` +
            picture(trader.photo, middle - face / 2, y, face, face / 2, 'face-picture')
          : `<circle cx="${middle}" cy="${y + face / 2}" r="${face / 2}" fill="#1d1d22"/>`) +
        (result
          ? metalText(
              look,
              result.multiple,
              middle,
              y + face + scoreSize * 0.3,
              scoreSize,
              `${CENTRED} style="font-family:'Score'"`,
            )
          : ''),
    },
    {
      height: 54 * k + (trader.role ? 40 * k : 0),
      draw: (y) =>
        text(trader.name, middle, y + 46 * k, 54 * k, `${CENTRED} font-weight="700" fill="${INK}"`) +
        (trader.role ? text(trader.role, middle, y + 88 * k, 30 * k, `${CENTRED} fill="${MUTED}"`) : ''),
    },
    {
      height: 30 * k,
      draw: (y) =>
        text(
          certificate.label.toUpperCase(),
          middle,
          y + 26 * k,
          30 * k,
          `${CENTRED} font-weight="600" letter-spacing="${6 * k}" fill="${MUTED}"`,
        ),
    },
    {
      height: amountSize * 0.78,
      draw: (y) =>
        metalText(
          look,
          certificate.amount,
          middle,
          y + amountSize * 0.76,
          amountSize,
          `${CENTRED} font-weight="800" letter-spacing="${(-0.045 * amountSize).toFixed(1)}"`,
        ),
    },
  ];
  if (result) {
    const column = (width - pad * 2) / 3;
    // One size for all three, small enough that the longest keeps clear of its neighbours.
    const longest = [result.netProfit, result.totalFees, result.roi].reduce((a, b) => (a.length >= b.length ? a : b));
    const valueSize = fitSize(longest, column - 28 * k, 54 * k, 0.56);
    const figure = (index: number, label: string, value: string, colour: string, y: number) =>
      text(
        label,
        pad + column * (index + 0.5),
        y + 22 * k,
        22 * k,
        `${CENTRED} font-weight="600" letter-spacing="${3.6 * k}" fill="${MUTED}"`,
      ) +
      text(value, pad + column * (index + 0.5), y + 82 * k, valueSize, `${CENTRED} font-weight="700" fill="${colour}"`);
    const rule = (index: number, y: number) =>
      `<rect x="${pad + column * index - 1}" y="${y + 6 * k}" width="2" height="${78 * k}" fill="#fff" opacity="0.08"/>`;
    blocks.push({
      height: 86 * k,
      draw: (y) =>
        figure(0, 'NET PROFIT', result.netProfit, result.gain ? look.main : INK, y) +
        figure(1, 'TOTAL FEES', result.totalFees, INK, y) +
        figure(2, 'ROI', result.roi, look.main, y) +
        rule(1, y) +
        rule(2, y),
    });
  }

  const footTop = foot - Math.max(logo, certificate.profileUrl ? code : 0);
  return top + flow(blocks, 24 * k, topLine + 26 * k, footTop) + firmsRow + wayToProfile(certificate, sheet, look);
}
