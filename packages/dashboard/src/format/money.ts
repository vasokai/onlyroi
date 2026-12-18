const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const USD_WHOLE = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const formatMoney = (value: number) => USD.format(value);
export const formatMoneyWhole = (value: number) => USD_WHOLE.format(value);

export function formatSignedMoney(value: number): string {
  return value > 0 ? `+${USD.format(value)}` : USD.format(value);
}

const USD_SHORT = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** A label for a bar: +$402 or +$3.9K, never the cents. */
export function formatShortMoney(value: number): string {
  const short = Math.abs(value) < 1000 ? USD_WHOLE.format(value) : USD_SHORT.format(value);
  return value > 0 ? `+${short}` : short;
}
