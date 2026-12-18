import { z } from 'zod';
import { CORRECTION_FIELDS } from './correction-fields';
import { FEE_SOURCES } from './enums';

export const challengeSchema = z.object({
  id: z.string().min(1),
  firm: z.string().min(1),
  externalId: z.string().min(1),
  program: z.string(),
  size: z.number().nonnegative(),
  purchasedAt: z.iso.datetime().nullable(),
  fee: z.number().nonnegative().nullable(),
  feeSource: z.enum(FEE_SOURCES),
  accountIds: z.array(z.string()),
  note: z.string().optional(),
  /** Fields carrying the user's own value instead of the firm's. */
  corrected: z.array(z.enum(CORRECTION_FIELDS)).optional(),
});

export type Challenge = z.infer<typeof challengeSchema>;
