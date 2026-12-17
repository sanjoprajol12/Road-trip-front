import { expect, it } from 'vitest';
import { siteTime } from './useSiteTime';
it('rolls into the next day in the configured zone and respects year-first dates', () => {
  const instant = '2026-12-31T18:15:00Z';
  expect(siteTime()(instant)).toBe('1 Jan 2027, 00:00');
  expect(siteTime('UTC', 'year-month-day')(instant)).toBe('2026-12-31, 18:15');
});
