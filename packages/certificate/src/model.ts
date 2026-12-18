import type { CertificateTier } from './tiers';

/** What the results behind a certificate came to, shown only when every fee behind them is known. */
export interface CertificateReturn {
  /** Payouts for each dollar of fees, as it is written: `4.6x`. */
  multiple: string;
  /** The same return as a percentage of fees: `362.1%`. */
  roi: string;
  netProfit: string;
  /** Whether the net is a gain, which decides its colour. */
  gain: boolean;
  totalFees: string;
}

interface CertificateBase {
  /** What the amount is: one payout, or a total. */
  label: string;
  amount: string;
  /** A line under the amount, such as the day a payout was made. */
  detail: string | null;
  trader: { name: string; role: string | null; photo: string | null };
  result: CertificateReturn | null;
  /** The finish the return has earned, which dresses the whole certificate. */
  tier: CertificateTier;
  /** Where the code leads; without it there is no code, only the site's name. */
  profileUrl: string | null;
  site: string;
}

/** One firm's payout or total: the firm is the subject, the trader signs it. */
export interface FirmCertificate extends CertificateBase {
  about: 'firm';
  firm: { name: string; logo: string | null };
}

/** The trader's whole account: the trader is the subject, the firms that paid stand behind it. */
export interface TraderCertificate extends CertificateBase {
  about: 'trader';
  /** The firms that paid most, each by its logo, and how many firms paid in all. */
  firms: { logos: readonly string[]; count: number; caption: string };
}

/** Everything a certificate says, already worded and formatted: the design only places it. */
export type Certificate = FirmCertificate | TraderCertificate;

/** The fonts the design is set in, each as an address a stylesheet can load: a data URL when it must travel. */
export interface CertificateFonts {
  sans: string;
  logo: string;
  score: string;
}
