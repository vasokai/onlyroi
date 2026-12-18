/** The sizes a certificate is drawn at, in pixels: a feed post, a square, and a story. */
export const CERTIFICATE_SHAPES = {
  post: { width: 1080, height: 1350 },
  square: { width: 1080, height: 1080 },
  story: { width: 1080, height: 1920 },
} as const;

export type CertificateShape = keyof typeof CERTIFICATE_SHAPES;
export const SHAPES = Object.keys(CERTIFICATE_SHAPES) as CertificateShape[];
