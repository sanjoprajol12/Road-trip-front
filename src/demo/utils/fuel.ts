// Fuel estimate for the trip planner (MRN-20): distance ÷ consumption × price. Units are explicit (km, km per
// litre, NPR per litre). Invalid input gives `null`, never a made-up number.
export interface FuelInput {
  distanceKm: number;
  kmPerLitre: number;
  pricePerLitreNpr: number;
  tankLitres: number;
}

export interface FuelEstimate {
  litres: number;
  costNpr: number;
  /** Distance a full tank covers. */
  rangeKm: number;
  /** Refuelling stops needed beyond the start, with a 20% reserve. */
  stops: number;
}

const positive = (n: number) => Number.isFinite(n) && n > 0;

export function estimateFuel(input: FuelInput): FuelEstimate | null {
  const { distanceKm, kmPerLitre, pricePerLitreNpr, tankLitres } = input;
  if (![distanceKm, kmPerLitre, pricePerLitreNpr, tankLitres].every(positive)) return null;
  const litres = distanceKm / kmPerLitre;
  const rangeKm = tankLitres * kmPerLitre;
  const usableRange = rangeKm * 0.8;
  return {
    litres: Math.round(litres * 10) / 10,
    costNpr: Math.round(litres * pricePerLitreNpr),
    rangeKm: Math.round(rangeKm),
    stops: Math.max(0, Math.ceil(distanceKm / usableRange) - 1),
  };
}
