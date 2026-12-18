import { gradient, text } from './pieces';
import type { TierLook } from './tiers';

/** What the tier's metal is made of, to sit in the document's definitions. */
export function metalDefs(look: TierLook): string {
  return (
    gradient('face', look.face, 0, 1) +
    (look.sheen ? gradient('sheen', look.sheen, 1, 0.35) : '') +
    (look.glitter
      ? `<pattern id="glitter" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r="1.3" fill="#fff"/><circle cx="11" cy="12" r="0.9" fill="#fff" opacity="0.7"/></pattern>`
      : '') +
    // A hard shadow under the letters gives them thickness; the soft one is the finish's own light.
    `<filter id="struck" x="-20%" y="-40%" width="140%" height="190%">` +
    `<feDropShadow dx="0" dy="5" stdDeviation="0" flood-color="#000" flood-opacity="0.55"/>` +
    `<feDropShadow dx="0" dy="0" stdDeviation="17" flood-color="${look.main}" flood-opacity="0.3"/>` +
    `</filter>`
  );
}

/**
 * A line set in the tier's metal. The sheen and the sparkle are the same letters drawn again over the first,
 * since a letter takes one paint at a time.
 */
export function metalText(look: TierLook, content: string, x: number, y: number, size: number, more: string): string {
  const layer = (paint: string, extra = '') => text(content, x, y, size, `${more} fill="url(#${paint})"${extra}`);
  return (
    `<g filter="url(#struck)">` +
    layer('face') +
    (look.sheen ? layer('sheen') : '') +
    (look.glitter ? layer('glitter', ' opacity="0.55"') : '') +
    `</g>`
  );
}
