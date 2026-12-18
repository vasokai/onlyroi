import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../../../', import.meta.url);

/** Whether the website is in this checkout: its copy of each asset is written only where it is. */
export const HAS_SITE = existsSync(fileURLToPath(new URL('apps/web', root)));
