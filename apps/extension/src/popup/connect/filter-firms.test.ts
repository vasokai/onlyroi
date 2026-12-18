import { FIRM_METAS } from '@onlyroi/importers/firms';
import { describe, expect, it } from 'vitest';
import { filterFirms } from './filter-firms';

const names = (category: 'cfd' | 'futures' | 'perps', search = '') =>
  filterFirms(FIRM_METAS, category, search).map((firm) => firm.name);

describe('filterFirms', () => {
  it('lists the selected market when nothing is typed', () => {
    expect(names('perps')).toEqual(['MyFundedPerps', 'Vest Markets', 'Breakout']);
    expect(names('futures')).toEqual([]);
  });

  it('searches every market, whatever tab is selected', () => {
    expect(names('futures', ' VEST ')).toEqual(['Vest Markets']);
    expect(names('perps', 'ftm')).toEqual(['FTMO']);
  });
});
