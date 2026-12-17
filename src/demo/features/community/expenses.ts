import type { Experience } from '../../fixtures/types';

export const totalNpr = (x: Experience) => Object.values(x.expensesNpr).reduce((a, b) => a + b, 0);
