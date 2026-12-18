import { SelectMenu, type SelectOption } from '@onlyroi/ui';
import type { CountryCode } from '@onlyroi/core';
import { COPY } from '../copy';
import { COUNTRIES } from './countries';
import { Flag } from './flag';

// The dropdown cannot hold an empty value, so "no country" has a name of its own.
const NONE = 'none';

const OPTIONS: readonly SelectOption[] = [
  { value: NONE, label: COPY.profile.country.none },
  ...COUNTRIES.map(({ code, name }) => ({ value: code, label: name, icon: <Flag code={code} /> })),
];

interface CountryFieldProps {
  value: CountryCode | null;
  onChange(value: CountryCode | null): void;
}

export function CountryField({ value, onChange }: CountryFieldProps) {
  const text = COPY.profile.country;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-ink-muted">{text.label}</span>
      <SelectMenu
        label={text.label}
        value={value ?? NONE}
        options={OPTIONS}
        onChange={(next) => onChange(next === NONE ? null : (next as CountryCode))}
        className="w-full"
      />
    </div>
  );
}
