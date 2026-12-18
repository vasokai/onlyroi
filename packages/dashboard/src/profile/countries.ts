import { COUNTRY_CODES, type CountryCode } from '@onlyroi/core';

const NAMES = new Intl.DisplayNames(['en'], { type: 'region' });

export const countryName = (code: CountryCode) => NAMES.of(code) ?? code;

export interface Country {
  code: CountryCode;
  name: string;
}

export const COUNTRIES: readonly Country[] = COUNTRY_CODES.map((code) => ({ code, name: countryName(code) })).sort(
  (a, b) => a.name.localeCompare(b.name),
);
