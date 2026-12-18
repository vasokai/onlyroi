import tailwindcss from '@tailwindcss/vite';
import { FIRM_METAS } from '@onlyroi/importers/firms';
import { defineConfig } from 'wxt';
import { EXTENSION_PUBLIC_KEY } from './extension-id';

const firmPages = FIRM_METAS.flatMap((meta) => meta.matches);
// The helper build volunteers use to record a firm that is not supported yet. It is never sent to a store.
const recorder = process.env.WXT_RECORDER === 'true';
const PAGES = ['background', 'dashboard', 'sidepanel', 'firm-agent', 'page-bridge'];
const RECORDER_PAGES = ['recorder', 'recorder-page', 'recorder-relay'];
// A store signs the package with its own key and refuses one that names another. Set for a build that is uploaded.
const forStore = process.env.WXT_STORE === 'true';

export default defineConfig({
  srcDir: 'src',
  // Safari defaults to manifest v2 in WXT; the sync engine needs the v3 scripting and session-storage APIs.
  manifestVersion: 3,
  outDirTemplate: '{{browser}}-mv{{manifestVersion}}{{modeSuffix}}',
  modules: ['@wxt-dev/module-react'],
  imports: false,
  filterEntrypoints: recorder ? [...PAGES, ...RECORDER_PAGES] : PAGES,
  vite: () => ({ plugins: [tailwindcss()] }),
  hooks: {
    'build:manifestGenerated': (wxt, manifest) => {
      // Set here, after WXT has added its own entries, so the list is exactly this one.
      manifest.host_permissions = firmPages;
      if (forStore) delete manifest.key;
      if (recorder) {
        manifest.name = 'Only ROI Recorder';
        manifest.permissions = [...(manifest.permissions ?? []), 'tabs'];
        // Asked for one site at a time, when the trader picks the tab to record.
        manifest.optional_host_permissions = ['https://*/*'];
      }
      if (wxt.config.browser === 'safari') {
        // Safari has no side panel; its panel is a window of its own.
        delete manifest.side_panel;
        manifest.permissions = manifest.permissions?.filter((permission) => permission !== 'sidePanel');
      }
      // Chrome and Safari warn about a key they do not know.
      if (wxt.config.browser !== 'firefox') delete manifest.browser_specific_settings;
    },
  },
  manifest: {
    name: 'Only ROI',
    key: EXTENSION_PUBLIC_KEY,
    description: 'Your real prop firm return: payouts received against challenge fees, across every firm.',
    permissions: ['storage', 'unlimitedStorage', 'scripting'],
    web_accessible_resources: [{ resources: ['page-bridge.js'], matches: firmPages }],
    action: { default_title: 'Only ROI' },
    // Firefox takes no manifest v3 extension without an id, and asks what leaves the browser.
    browser_specific_settings: {
      gecko: {
        id: 'extension@onlyroi.app',
        strict_min_version: '128.0',
        data_collection_permissions: { required: ['none'] },
      },
    },
  },
});
