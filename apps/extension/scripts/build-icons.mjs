// Renders every icon file from packages/ui/assets/icon.svg. Run after changing the icon: pnpm build:icons
import { copyFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { HAS_SITE } from './site.mjs';

const root = new URL('../../../', import.meta.url);
const at = (path) => fileURLToPath(new URL(path, root));

const SOURCE = at('packages/ui/assets/icon.svg');
const EXTENSION_SIZES = [16, 32, 48, 96, 128];
// iOS rounds the corners itself and paints transparent ones black, so its icon is a full square.
const APPLE = { size: 180, path: at('apps/web/src/app/apple-icon.png'), css: '#plate { rx: 0 }' };

const svg = await readFile(SOURCE, 'utf8');
const browser = await chromium.launch();

async function render(size, path, css = '') {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>html, body { margin: 0 } svg { display: block } ${css}</style>${svg}`);
  await page.screenshot({ path, omitBackground: true });
  await page.close();
}

for (const size of EXTENSION_SIZES) await render(size, at(`apps/extension/public/icon/${size}.png`));
if (HAS_SITE) {
  await render(APPLE.size, APPLE.path, APPLE.css);
  await copyFile(SOURCE, at('apps/web/src/app/icon.svg'));
}
await browser.close();
