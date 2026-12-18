import { z } from 'zod';
import { CORRECTION_FIELDS } from './correction-fields';
import { ACCOUNT_STATUSES, PHASES } from './enums';

export const accountSchema = z.object({
  id: z.string().min(1),
  firm: z.string().min(1),
  externalId: z.string().min(1),
  phase: z.enum(PHASES),
  status: z.enum(ACCOUNT_STATUSES),
  failReason: z.string().nullable(),
  startedAt: z.iso.datetime().nullable(),
  endedAt: z.iso.datetime().nullable(),
  size: z.number().nonnegative(),
  balance: z.number().nullable(),
  nextAccountId: z.string().nullable(),
  note: z.string().optional(),
  /** Fields carrying the user's own value instead of the firm's. */
  corrected: z.array(z.enum(CORRECTION_FIELDS)).optional(),
});

export type Account = z.infer<typeof accountSchema>;
