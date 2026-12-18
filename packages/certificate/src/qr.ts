import { create } from 'qrcode';

// The mark covers the middle, so the code carries the most spare data a QR code can.
const LEVEL = 'H';
// Each corner's finder square, in modules.
const EYE = 7;
// The share of the code's width the mark may hide without costing a scan at level H.
const HOLE = 0.26;

const INK = '#030303';

const eye = (x: number, y: number, accent: string) =>
  `<rect x="${x}" y="${y}" width="7" height="7" rx="2.2" fill="${INK}"/>` +
  `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1.4" fill="${accent}"/>` +
  `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.9" fill="${INK}"/>`;

/**
 * A QR code as SVG, sized `size` and placed at `x`, `y`: dark dots on the accent, which every scanner reads,
 * with the Only ROI mark in the middle.
 */
export function qrCode(url: string, x: number, y: number, size: number, accent: string): string {
  const { modules } = create(url, { errorCorrectionLevel: LEVEL });
  const count = modules.size;
  const hole = Math.round(count * HOLE);
  const from = Math.floor((count - hole) / 2);
  const to = from + hole;
  const inEye = (row: number, column: number) =>
    (row < EYE && column < EYE) || (row < EYE && column >= count - EYE) || (row >= count - EYE && column < EYE);
  const inHole = (row: number, column: number) => row >= from && row < to && column >= from && column < to;

  let dots = '';
  for (let row = 0; row < count; row += 1) {
    for (let column = 0; column < count; column += 1) {
      if (!modules.get(row, column) || inEye(row, column) || inHole(row, column)) continue;
      dots += `<circle cx="${column + 0.5}" cy="${row + 0.5}" r="0.43"/>`;
    }
  }
  const middle = hole / 2;
  const stroke = hole * 0.1;
  const mark =
    `<g transform="translate(${from} ${from})">` +
    `<rect x="0.6" y="0.6" width="${hole - 1.2}" height="${hole - 1.2}" rx="2" fill="${INK}"/>` +
    `<circle cx="${middle}" cy="${middle}" r="${hole * 0.24}" fill="none" stroke="${accent}" stroke-width="${stroke}"/>` +
    `<line x1="${hole * 0.2}" y1="${hole * 0.8}" x2="${hole * 0.8}" y2="${hole * 0.2}" stroke="${accent}" stroke-width="${stroke}" stroke-linecap="round"/>` +
    `</g>`;
  // Two modules of quiet room on every side, inside the tile.
  const quiet = 2;
  return (
    `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${-quiet} ${-quiet} ${count + quiet * 2} ${count + quiet * 2}">` +
    `<rect x="${-quiet}" y="${-quiet}" width="${count + quiet * 2}" height="${count + quiet * 2}" rx="${(count + quiet * 2) * 0.12}" fill="url(#tile)"/>` +
    `<g fill="${INK}">${dots}</g>` +
    eye(0, 0, accent) +
    eye(count - EYE, 0, accent) +
    eye(0, count - EYE, accent) +
    mark +
    `</svg>`
  );
}
