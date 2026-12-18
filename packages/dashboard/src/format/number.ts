import { COPY } from '../copy';

const PERCENT = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
const DECIMAL = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export const formatPercent = (value: number | null) => (value === null ? COPY.none : PERCENT.format(value));
export const formatDecimal = (value: number | null) => (value === null ? COPY.none : DECIMAL.format(value));
export const formatCount = (value: number) => value.toLocaleString('en-US');
export const formatMultiple = (value: number) => `${value.toFixed(2)}×`;
