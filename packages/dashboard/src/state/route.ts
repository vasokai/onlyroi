/** The pages of results, in the order a menu lists them. */
export const SECTION_TABS = ['overview', 'challenges', 'payouts', 'trades'] as const;
/** Everything the address can name: the pages of results, and settings, which a menu keeps apart. */
export const TABS = [...SECTION_TABS, 'settings'] as const;
export type TabId = (typeof TABS)[number];

export const SETTINGS_SECTIONS = ['firms', 'data'] as const;
export type SettingsSection = (typeof SETTINGS_SECTIONS)[number];

export interface Route {
  tab: TabId;
  /** Which part of settings is open; only read on the settings tab. */
  section: SettingsSection;
  firms: string[];
  from: string;
  to: string;
}

export const DEFAULT_ROUTE: Route = { tab: 'overview', section: 'firms', firms: [], from: '', to: '' };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isTab = (value: string): value is TabId => (TABS as readonly string[]).includes(value);
// Accounts became part of Challenges; an old link to it still lands there.
const MOVED: Record<string, TabId> = { accounts: 'challenges' };
const isSection = (value: string): value is SettingsSection => (SETTINGS_SECTIONS as readonly string[]).includes(value);
const dateOrEmpty = (value: string | null) => (value && DATE.test(value) ? value : '');

/** The selected tab and filters live in the address bar, e.g. `#/trades?firm=tradeify&from=2026-06-01`. */
export function parseRoute(hash: string): Route {
  const [path = '', query = ''] = hash.replace(/^#\/?/, '').split('?');
  const [named = '', section = ''] = path.split('/');
  const tab = MOVED[named] ?? named;
  const params = new URLSearchParams(query);
  return {
    tab: isTab(tab) ? tab : DEFAULT_ROUTE.tab,
    section: isSection(section) ? section : DEFAULT_ROUTE.section,
    firms: params.getAll('firm').filter(Boolean),
    from: dateOrEmpty(params.get('from')),
    to: dateOrEmpty(params.get('to')),
  };
}

export function formatRoute(route: Route): string {
  const params = new URLSearchParams();
  for (const firm of route.firms) params.append('firm', firm);
  if (route.from) params.set('from', route.from);
  if (route.to) params.set('to', route.to);
  const query = params.toString();
  const path = route.tab === 'settings' ? `settings/${route.section}` : route.tab;
  return `#/${path}${query ? `?${query}` : ''}`;
}
