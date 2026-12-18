import type { components } from '../../lib/api/schema';
type Trip = components['schemas']['Trip'];
type Settings = Trip['plan']['fuel'];
export const ranges = {
  km: [0.01, 100000],
  efficiency: [0.1, 300],
  price: [0.01, 10000],
  litres: [0.01, 500],
} as const;

export function estimate(f: Settings) {
  if (
    !f ||
    !Object.entries(ranges).every(([key, [min, max]]) => {
      const n = f[key as keyof typeof ranges];
      return n >= min && n <= max;
    })
  )
    return;
  const needed = f.km / f.efficiency;
  return {
    needed: needed.toFixed(2),
    range: (f.litres * f.efficiency).toFixed(1),
    cost: (needed * f.price).toFixed(2),
    refuel: needed > f.litres,
  };
}
