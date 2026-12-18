import { createPlatformCollector } from '../../shared/tradeify-platform/collect';
import { ACCOUNT_LIST, API, blueguardianMeta } from './meta';

export const blueguardianCollector = createPlatformCollector({
  meta: blueguardianMeta,
  api: API,
  accountList: ACCOUNT_LIST,
});
