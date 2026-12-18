import { createPlatformCollector } from '../../shared/tradeify-platform/collect';
import { ACCOUNT_LIST, API, tradeifyMeta } from './meta';

export const tradeifyCollector = createPlatformCollector({ meta: tradeifyMeta, api: API, accountList: ACCOUNT_LIST });
