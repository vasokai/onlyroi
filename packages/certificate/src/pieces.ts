import { escapeXml } from './escape';
import type { Stop } from './tiers';

export const GROUND = '#030303';
export const INK = '#f5f5f5';
export const MEDIUM = '#d4d4d4';
export const MUTED = '#8a8a93';

export const text = (content: string, x: number, y: number, size: number, more: string) =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size.toFixed(1)}" ${more}>${escapeXml(content)}</text>`;

/** A picture cut to a rounded square; `id` names its cut-out, so each picture on a certificate needs its own. */
export const picture = (href: string, x: number, y: number, size: number, radius: number, id: string) =>
  `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}"/></clipPath>` +
  `<image href="${escapeXml(href)}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`;

export const stops = (list: readonly Stop[]) =>
  list
    .map(
      ([offset, colour, opacity]) =>
        `<stop offset="${offset}" stop-color="${colour}"${opacity === undefined ? '' : ` stop-opacity="${opacity}"`}/>`,
    )
    .join('');

/** A gradient across a shape's own box, by its end points. */
export const gradient = (id: string, list: readonly Stop[], x2: number, y2: number) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
