import { fitSize } from './fit';
import { flow, type Block } from './flow';
import { wayToProfile } from './foot';
import { metalText } from './metal';
import type { FirmCertificate } from './model';
import { GROUND, INK, MEDIUM, MUTED, picture, text } from './pieces';
import type { Sheet } from './sheet';
import type { TierLook } from './tiers';
import { wordmark } from './wordmark';

const BRAND = '#07e88a';
// A digit's advance as a share of the amount's size, in the certificate's heaviest weight.
const DIGIT_ADVANCE = 0.6;
const CENTRED = 'text-anchor="middle"';

/** One firm's payout or total: the firm in the middle over the amount, the trader in the corner. */
export function firmLayout(certificate: FirmCertificate, sheet: Sheet, look: TierLook): string {
  const { width, k, pad, middle, topLine, foot, code } = sheet;
  const { trader, firm, result } = certificate;

  const face = 84 * k;
  const faceX = width - pad - face;
  const nameRight = trader.photo ? faceX - 18 * k : width - pad;
  const top =
    wordmark(pad, topLine, 64 * k, GROUND, BRAND) +
    text(
      trader.name,
      nameRight,
      trader.role ? topLine - 22 * k : topLine - 8 * k,
      34 * k,
      `text-anchor="end" font-weight="600" fill="${INK}"`,
    ) +
    (trader.role ? text(trader.role, nameRight, topLine + 10 * k, 24 * k, `text-anchor="end" fill="${MUTED}"`) : '') +
    (trader.photo ? picture(trader.photo, faceX, topLine - face * 0.72, face, face / 2, 'face-picture') : '');

  const facts = result
    ? text('NET PROFIT', pad, foot - 132 * k, 19 * k, `font-weight="600" letter-spacing="${3.4 * k}" fill="${MUTED}"`) +
      text(result.netProfit, pad, foot - 86 * k, 44 * k, `font-weight="700" fill="${result.gain ? look.main : INK}"`) +
      text('TOTAL FEES', pad, foot - 46 * k, 19 * k, `font-weight="600" letter-spacing="${3.4 * k}" fill="${MUTED}"`) +
      text(result.totalFees, pad, foot, 44 * k, `font-weight="700" fill="${INK}"`)
    : '';
  const footTop = foot - (result || certificate.profileUrl ? code : 40 * k);

  const mark = 120 * k;
  const amountSize = fitSize(certificate.amount, width - pad * 2, 210 * k, DIGIT_ADVANCE);
  const blocks: Block[] = [
    {
      height: (firm.logo ? mark + 20 * k : 0) + 38 * k,
      draw: (y) =>
        (firm.logo ? picture(firm.logo, middle - mark / 2, y, mark, 24 * k, 'firm-picture') : '') +
        text(
          firm.name,
          middle,
          y + (firm.logo ? mark + 20 * k : 0) + 32 * k,
          38 * k,
          `${CENTRED} font-weight="600" fill="${MEDIUM}"`,
        ),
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
  if (certificate.detail) {
    const detail = certificate.detail;
    blocks.push({
      height: 38 * k,
      draw: (y) => text(detail, middle, y + 32 * k, 38 * k, `${CENTRED} fill="${MEDIUM}"`),
    });
  }
  if (result) {
    const scoreSize = 124 * k;
    blocks.push({
      height: scoreSize * 0.78 + 40 * k,
      draw: (y) =>
        metalText(
          look,
          result.multiple,
          middle,
          y + scoreSize * 0.76,
          scoreSize,
          `${CENTRED} style="font-family:'Score'"`,
        ) +
        text(
          `${result.roi} ROI`.toUpperCase(),
          middle,
          y + scoreSize * 0.78 + 36 * k,
          24 * k,
          `${CENTRED} font-weight="600" letter-spacing="${4 * k}" fill="${MEDIUM}"`,
        ),
    });
  }

  return top + flow(blocks, 26 * k, topLine + 30 * k, footTop) + facts + wayToProfile(certificate, sheet, look);
}
