// Observation freshness (DESIGN_SYSTEM §7 FreshnessTag, MRN-10). Q-06 (staleness thresholds) is still open,
// so these are LOCAL DEMO POLICY values, shown as such on the status page: fresh up to 30 days, ageing up to
// 90, outdated after that. Nothing is ever labelled "live".
export const FRESHNESS_POLICY = { version: 'demo-1', freshDays: 30, ageingDays: 90 } as const;

export type Freshness = 'fresh' | 'ageing' | 'outdated';

const DAY = 24 * 60 * 60 * 1000;

export function ageInDays(isoDate: string, now = Date.now()): number {
  return Math.max(0, Math.floor((now - Date.parse(`${isoDate}T00:00:00Z`)) / DAY));
}

export function freshnessOf(isoDate: string, now = Date.now()): Freshness {
  const age = ageInDays(isoDate, now);
  if (age <= FRESHNESS_POLICY.freshDays) return 'fresh';
  if (age <= FRESHNESS_POLICY.ageingDays) return 'ageing';
  return 'outdated';
}
