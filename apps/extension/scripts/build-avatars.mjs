// Writes every profile picture, at the size it is shown, into the extension and the website.
// Run after adding artwork to packages/ui/assets/avatars: pnpm build:avatars
import { mkdir, readdir, rm } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { AVATARS } from '../../../packages/core/src/model/avatars.ts';
import { HAS_SITE } from './site.mjs';

const root = new URL('../../../', import.meta.url);
const at = (path) => fileURLToPath(new URL(path, root));

const SOURCE = at('packages/ui/assets/avatars');
const TARGETS = [at('apps/extension/public/avatars'), ...(HAS_SITE ? [at('apps/web/public/avatars')] : [])];
const FORMATS = ['.svg', '.png', '.jpg', '.jpeg', '.webp'];
// Shown at 80 px at most; 256 keeps it sharp on a dense screen without shipping the original.
const SIZE = 256;

const files = (await readdir(SOURCE)).filter((file) => FORMATS.includes(extname(file).toLowerCase()));
const sourceOf = new Map(files.map((file) => [file.slice(0, -extname(file).length), file]));

const listed = AVATARS.map((avatar) => avatar.id);
const missing = listed.filter((id) => !sourceOf.has(id));
const unlisted = [...sourceOf.keys()].filter((id) => !listed.includes(id));
if (missing.length || unlisted.length) {
  throw new Error(
    `The artwork and its list disagree. No file for: ${missing.join(', ') || 'none'}. Not in the list: ${unlisted.join(', ') || 'none'}.`,
  );
}

for (const target of TARGETS) {
  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  for (const id of listed) {
    await sharp(join(SOURCE, sourceOf.get(id)), { density: 300 })
      .resize(SIZE, SIZE, { fit: 'cover' })
      .webp({ quality: 86 })
      .toFile(join(target, `${id}.webp`));
  }
}
console.log(`Wrote ${listed.length} pictures to ${TARGETS.length} places.`);
