import { EMPTY_PROFILE } from '@onlyroi/core';
import type { DashboardSource, FirmStatus } from '@onlyroi/dashboard';
import { FIRM_METAS, findFirmMeta } from '@onlyroi/importers/firms';
import { TRANSLATORS } from '@onlyroi/importers/translators';
import { buildDataset, type FirmConnection } from '@onlyroi/store';
import { browser } from 'wxt/browser';
import { onRunsChanged, readRuns } from '../background/runs';
import { cancelSync } from '../firms/cancel-sync';
import { FIRM_LOGOS, SHOWCASE_TRADER_URL } from '@onlyroi/assets';
import { resyncFirm } from '../firms/resync-firm';
import { announceDataChanged, onDataChanged } from './change-channel';
import { certificateHost } from './certificate-host';
import { firmSyncState } from './firm-sync-state';
import { localPhoto, localProfileStore } from './local-profile-store';
import { createBackupHost } from './backup-host';
import { store } from './store';

function toStatus(
  meta: (typeof FIRM_METAS)[number],
  connection: FirmConnection | undefined,
  syncing: boolean,
): FirmStatus {
  return {
    slug: meta.slug,
    name: meta.name,
    dashboardUrl: meta.dashboardUrl,
    logoUrl: FIRM_LOGOS[meta.slug],
    syncState: firmSyncState(connection),
    lastSyncedAt: connection?.lastSyncedAt ?? null,
    categories: meta.categories,
    phaseLinks: meta.phaseLinks,
    syncing,
  };
}

// Set only for the build the stores' pictures are taken from. Fetched on demand, so no other build carries it.
const SAMPLE = import.meta.env.VITE_SAMPLE_DATA === 'true';

// The photo lives in extension storage; its address is read with the data, since `photoUrl` cannot wait.
let photo: { key: string; url: string } | undefined;

export const dashboardSource: DashboardSource = {
  backup: createBackupHost(store),
  async load() {
    if (SAMPLE) return (await import('./sample-data')).sampleData();
    photo = await localPhoto();
    const [{ dataset, brokenFirms }, connections, runs, profile] = await Promise.all([
      buildDataset(store, TRANSLATORS),
      store.listConnections(),
      readRuns(),
      // The results never wait on the profile: one that cannot be read leaves the header nameless.
      localProfileStore.get().catch(() => EMPTY_PROFILE),
    ]);
    const byFirm = new Map(connections.map((connection) => [connection.firm, connection]));
    return {
      dataset,
      profile,
      brokenFirms,
      firms: FIRM_METAS.map((meta) => toStatus(meta, byFirm.get(meta.slug), runs[meta.slug]?.status === 'running')),
    };
  },
  subscribe(onChange) {
    const stopData = onDataChanged(onChange);
    // A run starting or ending changes what a firm's sync button shows, before any record has changed.
    const stopRuns = onRunsChanged(onChange);
    return () => {
      stopData();
      stopRuns();
    };
  },
  syncFirm: resyncFirm,
  cancelSync,
  async setCorrection(correction) {
    await store.setCorrection(correction);
    announceDataChanged();
  },
  async clearCorrection(entityId, field) {
    await store.clearCorrection(entityId, field);
    announceDataChanged();
  },
  async deleteFirm(firm) {
    // A sync still reading the firm would put it straight back.
    await cancelSync(firm);
    await store.deleteFirm(firm);
    announceDataChanged();
  },
  async saveProfile(edit) {
    const saved = await localProfileStore.save(edit);
    if (saved.ok) announceDataChanged();
    return saved;
  },
  async savePhoto(photo) {
    const saved = await localProfileStore.savePhoto(photo);
    if (saved.ok) announceDataChanged();
    return saved;
  },
  // The pictures ship inside the extension, at its own address, so they show without asking any server.
  avatarUrl: (id) => `/avatars/${id}.webp`,
  photoUrl(key) {
    // The sample trader's photo ships with the extension; no store or server holds it.
    if (SAMPLE) return SHOWCASE_TRADER_URL;
    return photo?.key === key ? photo.url : '';
  },
  flagUrl: (code) => `/flags/${code.toLowerCase()}.svg`,
  firmLogoUrl: (firm) => FIRM_LOGOS[firm],
  openFirm(firm) {
    const meta = findFirmMeta(firm);
    if (meta) void browser.tabs.create({ url: meta.dashboardUrl });
  },
  certificate: certificateHost,
};
