import type { DashboardSource } from '@onlyroi/dashboard';
import logoFont from '@fontsource-variable/archivo/files/archivo-latin-wdth-italic.woff2?url';
import sansFont from '@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2?url';
import scoreFont from '@fontsource/black-ops-one/files/black-ops-one-latin-400-normal.woff2?url';

async function asDataUrl(url: string): Promise<string> {
  const blob = await (await fetch(url)).blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('the font could not be read'));
    reader.readAsDataURL(blob);
  });
}

// Read once: the same three files serve every certificate drawn in this page.
let fonts: ReturnType<DashboardSource['certificate']['fonts']> | undefined;

const SITE = 'onlyroi.app';

/** The certificate's fonts are the ones the extension already ships. */
export const certificateHost: DashboardSource['certificate'] = {
  fonts: () =>
    (fonts ??= Promise.all([asDataUrl(sansFont), asDataUrl(logoFont), asDataUrl(scoreFont)]).then(
      ([sans, logo, score]) => ({ sans, logo, score }),
    )),
  // The code on a certificate leads to the site.
  profileUrl: () => `https://${SITE}`,
  site: SITE,
};
