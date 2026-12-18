import type { CollectContext } from '../../contract/collect-context';
import { FirmRequestError } from '../../contract/errors';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt, idOf, objectAt } from '../../runtime/shape';
import { dashedCode } from './account-code';
import { FILL_FIELDS } from './fields';
import { TRADE_API } from './meta';

// The terminal asks for 1000 and was never seen asking for more, so a longer history stops here.
export const FILL_LIMIT = 1000;
const ABSENT_STATUSES: readonly number[] = [400, 404];

async function listFills(context: CollectContext, code: string): Promise<unknown[]> {
  const query = {
    account_id: dashedCode(code),
    limit: FILL_LIMIT,
    preferred_asset_name: 'new',
    trades: true,
    without_count: true,
  };
  try {
    const body = objectAt(await context.client.getJson(`${TRADE_API}/trades/history`, query), 'trades');
    return arrayAt(body.result, 'trades', 'trades');
  } catch (error) {
    // An account the terminal no longer knows has no history to read.
    if (error instanceof FirmRequestError && ABSENT_STATUSES.includes(error.status)) return [];
    throw error;
  }
}

export async function collectFills(context: CollectContext, code: string) {
  for (const row of await listFills(context, code)) {
    context.emit({
      kind: 'trade',
      externalId: `${code}:${idOf(row, 'transaction_id', 'trades')}`,
      data: { ...pickFields(row, FILL_FIELDS), account: code },
    });
  }
}
