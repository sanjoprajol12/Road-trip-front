import type { Preferences } from '../../recommendations/types';

// Input checks for the wizard (MRN-16 "validate inputs"). The engine assumes valid input.

export const LIMITS = { days: [1, 30], budget: [1000, 500_000] } as const;

export function validatePreferences(p: { days: string; budget: string }) {
  const errors: { days?: true; budget?: true } = {};
  const days = Number(p.days);
  const budget = Number(p.budget);
  if (!Number.isInteger(days) || days < LIMITS.days[0] || days > LIMITS.days[1]) errors.days = true;
  if (!Number.isFinite(budget) || budget < LIMITS.budget[0] || budget > LIMITS.budget[1])
    errors.budget = true;
  return { errors, days, budget };
}

export const DEFAULT_PREFERENCES: Preferences = {
  start: 'kathmandu',
  days: 3,
  budgetNpr: 15000,
  experience: 'intermediate',
  interests: [],
  surface: 'mixed_ok',
  season: 'autumn',
  motorcycle: 'standard',
};
