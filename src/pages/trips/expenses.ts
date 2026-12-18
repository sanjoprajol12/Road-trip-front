import type { components } from '../../lib/api/schema';
import { estimate } from './fuelEstimate';
import { travel as s } from '../../i18n/travel';
type Plan = components['schemas']['Trip']['plan'];
export type Category = NonNullable<Plan['costs'][number]['category']>;
export function expenses(plan: Pick<Plan, 'costs' | 'fuel' | 'budget'>) {
  const groups = new Map<Category, { planned: number; spent: number }>();
  const fuel = estimate(plan.fuel);
  const rows = [...plan.costs];
  if (fuel) rows.push({ name: s.fuelTitle, category: 'fuel', planned: Number(fuel.cost), spent: 0 });
  let planned = 0,
    spent = 0;
  for (const c of rows) {
    const key = c.category ?? 'other';
    const group = groups.get(key) ?? { planned: 0, spent: 0 };
    const p = Math.round(c.planned * 100),
      a = Math.round(c.spent * 100);
    group.planned += p;
    group.spent += a;
    planned += p;
    spent += a;
    groups.set(key, group);
  }
  const amount = (v: number) => (v / 100).toFixed(2);
  const budget = Math.round(plan.budget * 100);
  return {
    planned: amount(planned),
    spent: amount(spent),
    balance: amount(budget - planned),
    remaining: amount(budget - spent),
    groups: [...groups].map(([key, g]) => ({
      label: s.expenseCategories[key],
      planned: amount(g.planned),
      spent: amount(g.spent),
    })),
  };
}
