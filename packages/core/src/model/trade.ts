import { z } from 'zod';
import { SIDES } from './enums';

export const tradeSchema = z.object({
  id: z.string().min(1),
  firm: z.string().min(1),
  accountId: z.string().min(1),
  ticket: z.string().min(1),
  symbol: z.string().min(1),
  side: z.enum(SIDES),
  quantity: z.number().nonnegative(),
  openedAt: z.iso.datetime(),
  openPrice: z.number().nullable(),
  closedAt: z.iso.datetime(),
  closePrice: z.number().nullable(),
  stopLoss: z.number().nullable(),
  takeProfit: z.number().nullable(),
  pnl: z.number(),
});

export type Trade = z.infer<typeof tradeSchema>;
