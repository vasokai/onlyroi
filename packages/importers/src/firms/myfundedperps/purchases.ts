import type { JsonObject } from '../../contract/json';
import type { RawRecord } from '../../contract/raw-record';
import { ofKind, toIso, toNumber, toText, toTextList } from '../../shared';

export interface Purchase {
  fee: number;
  purchasedAt: string | null;
  program: string | null;
  size: number | null;
}

function isRealPayment(data: JsonObject): boolean {
  return data.status === 'paid' && data.isTest !== true;
}

// Cents, after store credit; one order can buy several accounts, so the charge is split between them.
function toPurchase(data: JsonObject, accounts: number): Purchase {
  const paidCents = (toNumber(data.amountCents) ?? 0) - (toNumber(data.refundedCents) ?? 0);
  return {
    fee: Math.max(0, Math.round(paidCents / accounts) / 100),
    purchasedAt: toIso(data.paidAt) ?? toIso(data.createdAt),
    program: toText(data['account.name']),
    size: toNumber(data.startingBalance),
  };
}

export function purchasesByAccountNumber(records: readonly RawRecord[]): Map<string, Purchase> {
  const byNumber = new Map<string, Purchase>();
  for (const record of ofKind(records, 'order')) {
    if (!isRealPayment(record.data)) continue;
    const numbers = toTextList(record.data.accountNumbers);
    const purchase = toPurchase(record.data, Math.max(1, numbers.length));
    for (const number of numbers) if (!byNumber.has(number)) byNumber.set(number, purchase);
  }
  return byNumber;
}
