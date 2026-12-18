import { SECTION_TABS, type TabId } from '@onlyroi/dashboard';

/** Everywhere the rail can take the user: each page of results, and settings. */
export type Place = TabId;
/** The places listed together, the dashboard first; settings sits apart from them, at the far end. */
export const PLACES: readonly Place[] = SECTION_TABS;
/** Where the panel opens, and what carries the sync for the firm on screen. */
export const HOME: Place = 'overview';
