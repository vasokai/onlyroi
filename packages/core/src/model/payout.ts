import { z } from 'zod';
import { CORRECTION_FIELDS } from './correction-fields';
import { PAYOUT_STATUSES } from './enums';

export const payoutSchema = z.object({
  id: z.string().min(1),
  firm: z.string().min(1),
  externalId: z.string().min(1),
  accountId: z.string().nullable(),
  requestedAt: z.iso.datetime().nullable(),
  status: z.enum(PAYOUT_STATUSES),
  listedAmount: z.number().nonnegative(),
  traderShare: z.number().min(0).max(1),
  note: z.string().optional(),
  /** Fields carrying the user's own value instead of the firm's. */
  corrected: z.array(z.enum(CORRECTION_FIELDS)).optional(),
});

export type Payout = z.infer<typeof payoutSchema>;
