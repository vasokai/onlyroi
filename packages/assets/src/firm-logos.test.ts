import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { FIRM_LOGOS } from './firm-logos';
import { UNRELEASED_LOGO_FILES } from './unreleased-logos';

test('every logo file in the folder is listed, and an unreleased firm has no logo on show', () => {
  for (const slug of Object.keys(UNRELEASED_LOGO_FILES)) expect(FIRM_LOGOS[slug]).toBeUndefined();
  const folder = fileURLToPath(new URL('./firm-logos', import.meta.url));
  const files = readdirSync(folder)
    .filter((name) => name.endsWith('.png'))
    .map((name) => name.slice(0, -'.png'.length));
  expect([...Object.keys(FIRM_LOGOS), ...Object.keys(UNRELEASED_LOGO_FILES)].sort()).toEqual(files.sort());
});
