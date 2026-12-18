import { GROUND, gradient, stops } from './pieces';
import type { FrameLevel, TierLook } from './tiers';

const INSET = 26;
const CORNER = 44;
// How thick the frame is at each level, and how far down the card it stays lit before it fades out.
const WIDTH: Record<FrameLevel, number> = { 0: 3, 1: 4, 2: 5, 3: 6, 4: 8 };
const LIT_TO: Record<FrameLevel, number> = { 0: 0, 1: 0.2, 2: 0.32, 3: 0.44, 4: 0.56 };
const GONE_BY: Record<FrameLevel, number> = { 0: 0.75, 1: 0.8, 2: 0.88, 3: 0.95, 4: 1 };

const mark = (x: number, y: number) =>
  `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" transform="rotate(45 ${x} ${y})" fill="url(#mark)" filter="url(#markglow)"/>`;

/**
 * The card behind everything: the ground, the light at its top, and the tier's frame. Every frame is lit from
 * above and fades out towards the foot; a higher tier's is thicker, richer and lit further down.
 */
export function frame(look: TierLook, width: number, height: number): { defs: string; drawn: string } {
  const level = look.frame;
  const full = level > 0;
  const ring = look.ring ?? [look.light, look.main, look.deep, look.main, look.light];
  const middle = width / 2;
  const box = `x="${INSET}" y="${INSET}" width="${width - INSET * 2}" height="${height - INSET * 2}" rx="${CORNER}"`;

  const defs =
    `<radialGradient id="rim" cx="0.5" cy="0" r="0.75" gradientTransform="translate(0.5 0) scale(0.8 1) translate(-0.5 0)">` +
    stops([
      [0, look.light],
      [0.39, look.main],
      [0.75, look.deep],
      [1, look.deep, 0],
    ]) +
    `</radialGradient>` +
    gradient(
      'ring',
      ring.map((colour, index) => [index / (ring.length - 1), colour]),
      1,
      1,
    ) +
    // What is white in the mask shows: the frame from its top down to where it is lit, then less and less.
    `<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">` +
    stops([
      [0, '#fff'],
      [LIT_TO[level], '#fff'],
      [GONE_BY[level], '#000'],
    ]) +
    `</linearGradient>` +
    `<mask id="lit"><rect width="${width}" height="${height}" fill="url(#fade)"/></mask>` +
    `<filter id="haze" x="-50%" y="-150%" width="200%" height="400%"><feGaussianBlur stdDeviation="90"/></filter>` +
    (level >= 3
      ? `<filter id="inner" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="46"/></filter><clipPath id="card"><rect width="${width}" height="${height}"/></clipPath>`
      : '') +
    (level >= 4
      ? gradient(
          'mark',
          [
            [0, look.light],
            [1, look.main],
          ],
          1,
          1,
        ) +
        `<filter id="markglow" x="-200%" y="-200%" width="500%" height="500%"><feDropShadow dx="0" dy="0" stdDeviation="10" flood-color="${look.main}" flood-opacity="0.9"/></filter>`
      : '');

  const drawn =
    `<rect width="${width}" height="${height}" fill="${GROUND}"/>` +
    `<ellipse cx="${middle}" cy="110" rx="${width * 0.42}" ry="170" fill="${look.main}" opacity="${look.haze}" filter="url(#haze)"/>` +
    // A glow held inside the card's edge, for the tiers that have earned one.
    (level >= 3
      ? `<g clip-path="url(#card)" mask="url(#lit)"><rect ${box} fill="none" stroke="${look.main}" stroke-width="70" opacity="0.2" filter="url(#inner)"/></g>`
      : '') +
    `<g${full ? ' mask="url(#lit)"' : ''}>` +
    `<rect ${box} fill="none" stroke="url(#${full ? 'ring' : 'rim'})" stroke-width="${WIDTH[level]}"/>` +
    (level >= 2
      ? `<rect x="${INSET + 18}" y="${INSET + 18}" width="${width - (INSET + 18) * 2}" height="${height - (INSET + 18) * 2}" rx="${CORNER - 14}" fill="none" stroke="${look.main}" stroke-opacity="0.38" stroke-width="2"/>`
      : '') +
    `</g>` +
    // The marks sit where the frame is lit: its top, and its sides a third of the way down.
    (level >= 4 ? mark(middle, INSET) + mark(INSET, height * 0.33) + mark(width - INSET, height * 0.33) : '');

  return { defs, drawn };
}
