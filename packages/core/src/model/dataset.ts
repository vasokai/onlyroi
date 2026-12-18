import { z } from 'zod';
import { accountSchema } from './account';
import { challengeSchema } from './challenge';
import { payoutSchema } from './payout';
import { tradeSchema } from './trade';

export const datasetSchema = z.object({
  challenges: z.array(challengeSchema),
  accounts: z.array(accountSchema),
  payouts: z.array(payoutSchema),
  trades: z.array(tradeSchema),
});

export type Dataset = z.infer<typeof datasetSchema>;

export const EMPTY_DATASET: Dataset = { challenges: [], accounts: [], payouts: [], trades: [] };

export function mergeDatasets(parts: readonly Dataset[]): Dataset {
  return {
    challenges: parts.flatMap((part) => part.challenges),
    accounts: parts.flatMap((part) => part.accounts),
    payouts: parts.flatMap((part) => part.payouts),
    trades: parts.flatMap((part) => part.trades),
  };
}
