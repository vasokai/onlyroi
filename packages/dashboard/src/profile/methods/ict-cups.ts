// The ICT badge: two cups open at the top, each holding two smaller cups, down to a fine chain.
const K = 0.7;

const circle = (cx: number, cy: number, r: number) =>
  `M${(cx - r).toFixed(2)} ${cy.toFixed(2)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`;

function cups(cx: number, cy: number, r: number, depth: number): string {
  const holeR = r * K;
  const holeY = cy - (r - holeR);
  const own = circle(cx, cy, r) + circle(cx, holeY, holeR);
  if (depth === 0) return own;
  const childR = (holeR / 2) * 0.92;
  return own + cups(cx, holeY - holeR / 2, childR, depth - 1) + cups(cx, holeY + holeR / 2, childR, depth - 1);
}

/** Drawn with the even-odd rule, so each nested ring alternates between filled and open. */
export const ICT_CUPS = cups(12, 7.6, 6.6, 4) + cups(12, 18.6, 4.4, 3);
