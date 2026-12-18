// Every length is a share of the letters' size, so the mark scales as one piece.
// The letters' own widths in the logo's face at its widest and heaviest, so nothing is squeezed to fit.
const ONLY_WIDTH = 3.46;
const GAP = 0.1;
const ROI_WIDTH = 2.26;
const BOX_PAD = 0.14;
// The box leans with the italic letters: 14°, which over its height shifts the top edge this far right.
const LEAN = 0.21;
const BOX_TOP = -0.79;
const BOX_FOOT = 0.07;

/** How wide the wordmark is at a letter size, for placing what sits beside it. */
export const wordmarkWidth = (size: number) => (ONLY_WIDTH + GAP + ROI_WIDTH + BOX_PAD * 2 + LEAN) * size;

/**
 * The Only ROI wordmark with its baseline at `x`, `y`. The widths are set, not measured, so it is the same
 * shape wherever it is drawn.
 */
export function wordmark(x: number, y: number, size: number, ground: string, accent: string): string {
  const s = (share: number) => (share * size).toFixed(2);
  const box = (ONLY_WIDTH + GAP) * size;
  const right = box + (ROI_WIDTH + BOX_PAD * 2) * size;
  const top = BOX_TOP * size;
  const foot = BOX_FOOT * size;
  const lean = LEAN * size;
  const letters = `style="font-family:'Logo';font-style:italic;font-weight:900;font-stretch:125%" font-size="${size}" lengthAdjust="spacingAndGlyphs"`;
  return (
    `<g transform="translate(${x} ${y})">` +
    `<text ${letters} textLength="${s(ONLY_WIDTH)}" fill="#fff">ONLY</text>` +
    // The stroke through the O, edged in the ground colour so it reads as cut through the letter. Its colour is
    // flat: a gradient measured against a line's own box has no height to run over, and paints nothing.
    `<g transform="translate(${s(0.52)} ${s(-0.36)}) rotate(-40)" stroke-linecap="round">` +
    `<line x1="${s(-0.62)}" x2="${s(0.62)}" stroke="${ground}" stroke-width="${s(0.17)}"/>` +
    `<line x1="${s(-0.62)}" x2="${s(0.62)}" stroke="${accent}" stroke-width="${s(0.1)}"/>` +
    `</g>` +
    `<polygon points="${(box + lean).toFixed(2)},${top.toFixed(2)} ${(right + lean).toFixed(2)},${top.toFixed(2)} ${right.toFixed(2)},${foot.toFixed(2)} ${box.toFixed(2)},${foot.toFixed(2)}" fill="url(#accent)"/>` +
    `<text ${letters} x="${(box + (BOX_PAD + LEAN * 0.35) * size).toFixed(2)}" textLength="${s(ROI_WIDTH)}" fill="${ground}">ROI</text>` +
    `</g>`
  );
}
