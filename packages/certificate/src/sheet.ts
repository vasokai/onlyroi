import { CERTIFICATE_SHAPES, type CertificateShape } from './shapes';

// How much each shape steps the design's sizes up or down from the feed post it was drawn for.
const SCALE: Record<CertificateShape, number> = { post: 1, square: 0.8, story: 1.12 };

/** The measures every part of a certificate is placed by, for one shape. */
export interface Sheet {
  width: number;
  height: number;
  /** Multiplies every size, so the design steps down for a square and up for a story. */
  k: number;
  pad: number;
  middle: number;
  /** The baseline of the top row. */
  topLine: number;
  /** The baseline of the foot row. */
  foot: number;
  /** The side of the code's tile. */
  code: number;
}

export function sheetOf(shape: CertificateShape): Sheet {
  const { width, height } = CERTIFICATE_SHAPES[shape];
  const k = SCALE[shape];
  const pad = 84 * k;
  return { width, height, k, pad, middle: width / 2, topLine: pad + 64 * k * 0.8, foot: height - pad, code: 190 * k };
}
