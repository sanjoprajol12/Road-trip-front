import { expect, it } from 'vitest';
import { estimate } from './fuelEstimate';

const input = { km: 150, efficiency: 30, price: 160.25, litres: 5 };

it('uses unrounded consumption for price and range checks', () => {
  expect(estimate(input)).toEqual({ needed: '5.00', range: '150.0', cost: '801.25', refuel: false });
  expect(estimate({ ...input, km: 150.01 })).toMatchObject({ cost: '801.30', refuel: true });
});

it('leaves missing and invalid assumptions unestimated', () => {
  expect(estimate(undefined)).toBeUndefined();
  for (const key of Object.keys(input)) {
    expect(estimate({ ...input, [key]: 0 })).toBeUndefined();
    expect(estimate({ ...input, [key]: Infinity })).toBeUndefined();
  }
});
