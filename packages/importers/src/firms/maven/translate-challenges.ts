import { entityId, type Challenge } from '@onlyroi/core';
import type { RawRecord } from '../../contract/raw-record';
import { toIso, toNumber, toText } from '../../shared';
import { mavenMeta } from './meta';
import { fromCents } from './money';

const FIRM = mavenMeta.slug;

/** The challenge's accounts in the order they were reached. */
function accountsOf(challengeId: string, accounts: readonly RawRecord[]): string[] {
  return accounts
    .filter((account) => account.data.userChallengeId === challengeId)
    .sort((a, b) => (toNumber(a.data.phaseNumber) ?? 0) - (toNumber(b.data.phaseNumber) ?? 0))
    .map((account) => entityId(FIRM, account.externalId));
}

/**
 * One challenge per purchase. Maven names the order behind it but serves the order nowhere, so the fee is
 * not known and is left for the trader to enter.
 */
export function toChallenge(record: RawRecord, accounts: readonly RawRecord[]): Challenge {
  const size = fromCents(record.data.initialDeposit) ?? 0;
  const name = toText(record.data['challenge.name']) ?? toText(record.data['challenge.displayKey']) ?? '';
  return {
    id: entityId(FIRM, record.externalId),
    firm: FIRM,
    externalId: record.externalId,
    program: name,
    size,
    purchasedAt: toIso(record.data.createdAt),
    fee: null,
    feeSource: 'unknown',
    accountIds: accountsOf(record.externalId, accounts),
  };
}
