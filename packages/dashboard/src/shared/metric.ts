export interface Metric {
  label: string;
  value: string;
  /** A few muted words after the value, such as a count. */
  detail?: string;
  tone?: 'gain' | 'loss' | 'neutral';
  /** What the figure means, shown when the label is hovered or tapped. */
  tip?: string;
  /** Why the figure cannot be relied on yet. */
  warning?: string;
}
