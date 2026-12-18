import { scenarioRoutes as platformRoutes } from '../../shared/tradeify-platform/fixtures';
import { ACCOUNT_LIST, API } from './meta';

export { USER_ID } from '../../shared/tradeify-platform/fixtures';

// Blue Guardian runs on the same platform as Tradeify: the same shapes, at this firm's addresses.
export const scenarioRoutes = (listExtra: Record<string, unknown> = {}) =>
  platformRoutes(API, ACCOUNT_LIST.path, listExtra);
