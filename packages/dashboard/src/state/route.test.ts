import { describe, expect, it } from 'vitest';
import { DEFAULT_ROUTE, formatRoute, parseRoute, SECTION_TABS } from './route';

describe('route', () => {
  it('round-trips the tab and filters', () => {
    const route = {
      tab: 'trades',
      section: 'firms',
      firms: ['tradeify', 'alpha-capital'],
      from: '2026-06-01',
      to: '',
    } as const;
    expect(parseRoute(formatRoute({ ...route, firms: [...route.firms] }))).toEqual(route);
  });

  it('names the part of settings in the path', () => {
    expect(formatRoute({ ...DEFAULT_ROUTE, tab: 'settings' })).toBe('#/settings/firms');
    expect(parseRoute('#/settings/firms').tab).toBe('settings');
    expect(parseRoute('#/settings/nope').section).toBe('firms');
  });

  it('opens the dashboard for a page that no longer exists', () => {
    expect(parseRoute('#/accounts-old').tab).toBe(DEFAULT_ROUTE.tab);
    expect(parseRoute('#/settings/account').section).toBe('firms');
  });

  it('falls back to defaults on anything it does not recognise', () => {
    expect(parseRoute('')).toEqual(DEFAULT_ROUTE);
    expect(parseRoute('#/nope?from=yesterday&to=2026-13-99x')).toEqual(DEFAULT_ROUTE);
  });
});
