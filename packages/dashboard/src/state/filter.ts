import type { DatasetFilter } from '@onlyroi/core';
import type { Route } from './route';

export function toDatasetFilter(route: Route): DatasetFilter {
  return {
    firms: route.firms,
    from: route.from ? `${route.from}T00:00:00.000Z` : undefined,
    to: route.to ? `${route.to}T23:59:59.999Z` : undefined,
  };
}
