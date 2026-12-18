// Copies the round flag of every listed country into the extension and the website.
// Run after changing the country list or the circle-flags version: pnpm build:flags
import { copyFile, mkdir, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COUNTRY_CODES } from '../../../packages/core/src/model/countries.ts';
import { HAS_SITE } from './site.mjs';

const root = new URL('../../../', import.meta.url);
const at = (path) => fileURLToPath(new URL(path, root));

// circle-flags (MIT, github.com/HatScripts/circle-flags): one round SVG per country, named by its code.
const SOURCE = join(dirname(createRequire(import.meta.url).resolve('circle-flags/package.json')), 'flags');
const TARGETS = [at('apps/extension/public/flags'), ...(HAS_SITE ? [at('apps/web/public/flags')] : [])];

for (const target of TARGETS) {
  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  // A country the library has no flag for stops the run here, by name, rather than showing a hole later.
  for (const code of COUNTRY_CODES) {
    const file = `${code.toLowerCase()}.svg`;
    await copyFile(join(SOURCE, file), join(target, file));
  }
}
console.log(`Copied ${COUNTRY_CODES.length} flags to ${TARGETS.length} places.`);
