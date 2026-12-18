import { it, expect } from 'vitest';
import { fuelGaps } from './fuelGaps';

const checkpoints = ['A', 'B', 'C', 'D'].map((id) => ({ id, name: id }));
const legs = checkpoints.slice(1).map((to, i) => ({ id: String(i), from: checkpoints[i]!, to, km: 10 }));
const now = Date.parse('2026-10-01');
it('splits only at fresh fuel listings and keeps the final stretch', () => {
  const gaps = fuelGaps(
    legs,
    [
      { kind: 'fuel', destinationId: 'B', confirmed: '2024-01-01' },
      { kind: 'food', destinationId: 'B', confirmed: '2026-09-01' },
      { kind: 'fuel', destinationId: 'C', confirmed: '2026-09-01' },
    ],
    undefined,
    now,
  );
  expect(gaps).toEqual([
    { from: 'A', to: 'C', km: 20, listed: true },
    { from: 'C', to: 'D', km: 10, listed: false },
  ]);
});
it('never joins stretches separated by an unselected leg', () => {
  expect(fuelGaps(legs, [], new Set(['0', '2']))).toEqual([
    { from: 'A', to: 'B', km: 10, listed: false },
    { from: 'C', to: 'D', km: 10, listed: false },
  ]);
});
