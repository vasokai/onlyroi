import { TRADER_STYLES, type TraderStyle } from '@onlyroi/core';
import { SelectField } from '@onlyroi/ui';
import { COPY } from '../copy';

const NONE = '';

interface StyleFieldProps {
  value: TraderStyle | null;
  onChange(value: TraderStyle | null): void;
}

export function StyleField({ value, onChange }: StyleFieldProps) {
  const text = COPY.profile.style;
  return (
    <SelectField
      label={text.label}
      value={value ?? NONE}
      onChange={(event) => onChange(TRADER_STYLES.find((style) => style === event.target.value) ?? null)}
    >
      <option value={NONE}>{text.none}</option>
      {TRADER_STYLES.map((style) => (
        <option key={style} value={style}>
          {text.names[style]}
        </option>
      ))}
    </SelectField>
  );
}
