import { describe, expect, it } from 'vitest';
import { ageInWords } from './age';
import { estimateFuel } from './fuel';
import { ageInDays, freshnessOf } from './freshness';

const NOW = Date.parse('2026-12-07T06:00:00Z');

describe('freshness (local demo policy, Q-06 open)', () => {
  it('labels by age and never calls anything live', () => {
    expect(freshnessOf('2026-12-07', NOW)).toBe('fresh');
    expect(freshnessOf('2026-11-07', NOW)).toBe('fresh');
    expect(freshnessOf('2026-11-06', NOW)).toBe('ageing');
    expect(freshnessOf('2026-09-08', NOW)).toBe('ageing');
    expect(freshnessOf('2026-09-07', NOW)).toBe('outdated');
  });

  it('never reports a negative age for a date after today', () => {
    expect(ageInDays('2026-12-09', NOW)).toBe(0);
  });

  it('says the age in words', () => {
    expect([0, 1, 12, 45, 400].map(ageInWords)).toEqual([
      'today',
      '1 day ago',
      '12 days ago',
      '1 month ago',
      '1 year ago',
    ]);
  });
});

describe('fuel estimate (MRN-20)', () => {
  it('computes litres, cost, range and stops with a 20% reserve', () => {
    expect(estimateFuel({ distanceKm: 290, kmPerLitre: 40, pricePerLitreNpr: 170, tankLitres: 10 })).toEqual({
      litres: 7.3,
      costNpr: 1233,
      rangeKm: 400,
      stops: 0,
    });
    expect(
      estimateFuel({ distanceKm: 700, kmPerLitre: 30, pricePerLitreNpr: 170, tankLitres: 10 })?.stops,
    ).toBe(2);
  });

  it('gives no number for invalid input', () => {
    expect(estimateFuel({ distanceKm: 0, kmPerLitre: 40, pricePerLitreNpr: 170, tankLitres: 10 })).toBeNull();
    expect(
      estimateFuel({ distanceKm: 100, kmPerLitre: Number.NaN, pricePerLitreNpr: 170, tankLitres: 10 }),
    ).toBeNull();
  });
});
