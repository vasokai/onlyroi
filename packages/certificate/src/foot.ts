import type { Certificate } from './model';
import { INK, MUTED, text } from './pieces';
import { qrCode } from './qr';
import type { Sheet } from './sheet';
import type { TierLook } from './tiers';

/** The way to the trader's profile, in the foot's right corner: a code when there is somewhere for it to lead. */
export function wayToProfile(certificate: Certificate, sheet: Sheet, look: TierLook): string {
  const { width, pad, foot, code, k } = sheet;
  if (!certificate.profileUrl) {
    return text(certificate.site, width - pad, foot, 30 * k, `text-anchor="end" font-weight="600" fill="${MUTED}"`);
  }
  const left = width - pad - code;
  return (
    qrCode(certificate.profileUrl, left, foot - code, code, look.main) +
    text(
      certificate.trader.name,
      left - 22 * k,
      foot - code / 2 - 4 * k,
      28 * k,
      `text-anchor="end" font-weight="600" fill="${INK}"`,
    ) +
    text(certificate.site, left - 22 * k, foot - code / 2 + 28 * k, 24 * k, `text-anchor="end" fill="${MUTED}"`)
  );
}
