import type { CollectContext } from '../../contract/collect-context';
import type { JsonObject } from '../../contract/json';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt } from '../../runtime/shape';
import { toNumber, toText } from '../../shared';
import { CATALOG_FIELDS } from './fields';
import { API } from './meta';
import { orAbsent } from './requests';

export interface ListPrices {
  byPlan: Map<string, number>;
  bySize: Map<number, number | null>;
}

function addSizePrice(bySize: ListPrices['bySize'], size: number, amount: number) {
  const known = bySize.get(size);
  bySize.set(size, known === undefined || known === amount ? amount : null);
}

export async function listPrices(context: CollectContext): Promise<ListPrices> {
  const body = await orAbsent(context.client.getJson(`${API}/v3/payments/catalog`), { products: [] });
  const prices: ListPrices = { byPlan: new Map(), bySize: new Map() };
  for (const product of arrayAt(body, 'products', 'catalog')) {
    const picked = pickFields(product, CATALOG_FIELDS);
    const amount = toNumber(picked['price.amount']);
    if (amount === null || picked['price.currency'] !== 'USD') continue;
    const plan = toText(picked.planId);
    const size = toNumber(picked['plan.accountSize']);
    if (plan) prices.byPlan.set(plan, amount);
    if (size !== null) addSizePrice(prices.bySize, size, amount);
  }
  return prices;
}

export function listPriceOf(row: JsonObject, prices: ListPrices): number | null {
  const byPlan = prices.byPlan.get(String(row.plan_id));
  if (byPlan !== undefined) return byPlan;
  const size = toNumber(row.initial_capital);
  return size === null ? null : (prices.bySize.get(size) ?? null);
}
