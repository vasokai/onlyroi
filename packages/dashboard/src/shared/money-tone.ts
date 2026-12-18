/** Money made reads green; money lost stays a quiet grey, never red. */
export const moneyTone = (amount: number) => (amount > 0 ? 'text-gain' : amount < 0 ? 'text-ink-medium' : 'text-ink');
