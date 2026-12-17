import { describe, expect, it } from 'vitest';
import { DESTINATIONS } from '../../fixtures/destinations';
import { applyFilters, EMPTY_FILTERS, filtersFromParams, paramsFromFilters } from './filters';

const published = DESTINATIONS.filter((x) => x.published);
const names = (f: Partial<typeof EMPTY_FILTERS>) =>
  applyFilters(published, { ...EMPTY_FILTERS, ...f }).map((x) => x.slug);

describe('explore filters (MRN-05)', () => {
  it('searches name and district', () => {
    expect(names({ q: 'palpa' })).toEqual(['tansen']);
  });

  it('keeps a destination whose cost is unknown, but drops a known cost above the budget', () => {
    const r = names({ budget: 10_000 });
    expect(r).toContain('ilam');
    expect(r).not.toContain('muktinath');
  });

  it('never returns an unrated destination for a difficulty filter', () => {
    expect(names({ difficulty: 'easy' })).not.toContain('ilam');
  });

  it('counts days there and back from the chosen start', () => {
    expect(names({ days: 2 })).not.toContain('kalinchowk');
    expect(names({ days: 2, start: 'pokhara' })).toContain('tansen');
  });

  it('round-trips through the address and ignores invalid values', () => {
    const f = filtersFromParams(
      new URLSearchParams('days=-3&difficulty=extreme&interests=lakes,bogus&season=spring'),
    );
    expect(f).toMatchObject({ days: null, difficulty: null, interests: ['lakes'], season: 'spring' });
    expect(paramsFromFilters(f).toString()).toBe('season=spring&interests=lakes');
  });
});
