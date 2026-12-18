export function toneOf(value: number): 'gain' | 'loss' | 'neutral' {
  if (value > 0) return 'gain';
  return value < 0 ? 'loss' : 'neutral';
}
