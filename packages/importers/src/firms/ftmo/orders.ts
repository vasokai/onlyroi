import type { RawRecord } from '../../contract/raw-record';
import { toIso, toText } from '../../shared';
import { readMoney } from './money';

const PAID = 'paid';

export interface PaidOrder {
  externalId: string;
  program: string;
  size: number;
  purchasedAt: string | null;
  fee: number | null;
}

export function paidOrders(records: readonly RawRecord[]): PaidOrder[] {
  return records
    .filter((record) => record.data.status === PAID)
    .map(({ externalId, data }) => ({
      externalId,
      program: toText(data.accountTypeName) ?? '',
      size: readMoney(data, 'accountSize') ?? 0,
      purchasedAt: toIso(data.dateOfPayment) ?? toIso(data.dateOfOrder),
      fee: readMoney(data, 'amountToPay'),
    }));
}
