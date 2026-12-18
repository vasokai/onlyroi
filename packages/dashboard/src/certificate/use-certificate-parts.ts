import type { CertificateFonts } from '@onlyroi/certificate';
import { useEffect, useState } from 'react';
import { COPY } from '../copy';
import { useSource } from '../data/source-context';
import { useProfile } from '../profile/profile-context';
import { useFirms } from '../shared/firm-names';
import type { CertificateSigner, FirmFace } from './certificate-figures';
import { toDataUrl } from './to-data-url';

export interface CertificateParts {
  signer: CertificateSigner;
  /** Each firm asked for, by its slug, with its logo read in. */
  firms: ReadonlyMap<string, FirmFace>;
  fonts: CertificateFonts;
}

export type PartsState = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; parts: CertificateParts };

// A picture that cannot be read is left out; the certificate is still worth having without it.
const picture = (url: string | null | undefined) => (url ? toDataUrl(url).catch(() => null) : Promise.resolve(null));

/** Gathers who signs a certificate and the firms it shows, with every picture and font read in, ready to draw. */
export function useCertificateParts(firms: readonly string[]): PartsState {
  const source = useSource();
  const profile = useProfile();
  const known = useFirms();
  const [state, setState] = useState<PartsState>({ status: 'loading' });
  // The list is made anew on every render; its content is what decides whether to read again.
  const wanted = firms.join('|');

  useEffect(() => {
    let current = true;
    const slugs = wanted === '' ? [] : wanted.split('|');
    const photoUrl = profile.photo
      ? source.photoUrl(profile.photo)
      : profile.avatar
        ? source.avatarUrl(profile.avatar)
        : null;
    Promise.all([
      source.certificate.fonts(),
      picture(photoUrl),
      Promise.all(slugs.map((slug) => picture(known.get(slug)?.logoUrl))),
    ])
      .then(([fonts, photo, logos]) => {
        if (!current) return;
        setState({
          status: 'ready',
          parts: {
            fonts,
            firms: new Map(
              slugs.map((slug, index) => [slug, { name: known.get(slug)?.name ?? slug, logo: logos[index] ?? null }]),
            ),
            signer: {
              trader: {
                name: profile.username ?? COPY.certificate.unnamed,
                role: profile.style ? COPY.profile.style.names[profile.style] : null,
                photo,
              },
              profileUrl: profile.username ? source.certificate.profileUrl(profile.username) : null,
              site: source.certificate.site,
            },
          },
        });
      })
      .catch(() => {
        if (current) setState({ status: 'failed' });
      });
    return () => {
      current = false;
    };
  }, [source, profile, known, wanted]);

  return state;
}
