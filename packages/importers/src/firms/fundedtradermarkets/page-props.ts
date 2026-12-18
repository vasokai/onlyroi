import type { CollectContext } from '../../contract/collect-context';
import { UnexpectedResponseError } from '../../contract/errors';
import { flightProps, flightRows } from '../../runtime/flight';
import { ORIGIN } from './meta';

/** Every array a dashboard page holds under any of `props`. None at all means the page was not the one asked for. */
export async function pageLists(
  context: CollectContext,
  path: string,
  props: string | readonly string[],
  step: string,
) {
  const payload = await context.client.getFlight(ORIGIN + path);
  const rows = flightRows(payload);
  const lists = [props]
    .flat()
    .flatMap((prop) => flightProps(rows, prop))
    .filter((value): value is unknown[] => Array.isArray(value));
  if (lists.length === 0) throw new UnexpectedResponseError(step);
  return lists;
}
