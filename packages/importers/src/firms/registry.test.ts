import { describe, expect, it } from 'vitest';
import { COLLECTORS } from './collectors';
import { BUILT_FIRM_METAS, FIRM_METAS } from './metas';
import { TRANSLATORS } from './translators';
import { UNRELEASED } from './unreleased';

describe('firm registry', () => {
  it('has a collector and a translator for every firm built, under unique slugs', () => {
    const slugs = BUILT_FIRM_METAS.map((meta) => meta.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(COLLECTORS.map((collector) => collector.meta.slug).sort()).toEqual([...slugs].sort());
    expect(TRANSLATORS.map((translator) => translator.meta.slug).sort()).toEqual([...slugs].sort());
  });

  it('offers every firm built but the unreleased', () => {
    const offered = FIRM_METAS.map((meta) => meta.slug);
    for (const { meta } of UNRELEASED) expect(offered).not.toContain(meta.slug);
    expect(offered).toHaveLength(BUILT_FIRM_METAS.length - UNRELEASED.length);
  });

  it('files every firm under at least one market', () => {
    for (const meta of BUILT_FIRM_METAS) expect(meta.categories.length).toBeGreaterThan(0);
  });

  it('only matches https pages', () => {
    for (const meta of BUILT_FIRM_METAS) {
      for (const pattern of meta.matches) expect(pattern.startsWith('https://')).toBe(true);
    }
  });
});
