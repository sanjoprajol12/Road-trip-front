import { it, expect } from 'vitest';
import { expenses } from './expenses';
it('groups legacy rows, adds estimated fuel once and separates actual spending', () => {
  expect(
    expenses({
      budget: 20,
      fuel: { km: 2, price: 150, efficiency: 10, litres: 5 },
      costs: [
        { name: 'Misc', planned: 0.1, spent: 1.25 },
        { name: 'Fees', planned: 0.2, spent: 0 },
        { name: 'Pump', category: 'fuel', planned: 0, spent: 10 },
      ],
    }),
  ).toEqual({
    planned: '30.30',
    spent: '11.25',
    balance: '-10.30',
    remaining: '8.75',
    groups: [
      { label: 'Other', planned: '0.30', spent: '1.25' },
      { label: 'Fuel', planned: '30.00', spent: '10.00' },
    ],
  });
});
