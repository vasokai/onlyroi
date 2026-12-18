/** Gives every id a made-up twin of the same shape, the same twin each time, so rows still point at each other. */
export interface Pseudonyms {
  of(value: string): string;
}

const DIGITS = '0123456789';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = LOWER.toUpperCase();

export function createPseudonyms(): Pseudonyms {
  const known = new Map<string, string>();
  let state = 1;
  const next = (span: number) => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state % span;
  };
  const twin = (value: string) =>
    [...value]
      .map((char, index) => {
        // A number keeps a leading digit that is not zero, or it would lose a place.
        if (DIGITS.includes(char)) return index === 0 ? DIGITS[1 + next(9)] : DIGITS[next(10)];
        if (LOWER.includes(char)) return LOWER[next(26)];
        if (UPPER.includes(char)) return UPPER[next(26)];
        return char;
      })
      .join('');
  return {
    of(value) {
      const made = known.get(value) ?? twin(value);
      known.set(value, made);
      return made;
    },
  };
}
