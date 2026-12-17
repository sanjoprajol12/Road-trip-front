import { d } from '../../i18n/demo.en';

/** A recorded value, or "Unknown" in muted text: missing data is never filled in (MRN-06). */
export function Value({ value, format }: { value: number | null; format: (n: number) => string }) {
  if (value === null) return <span className="text-muted">{d.unknown}</span>;
  return <span className="tabular-nums">{format(value)}</span>;
}

/** DESIGN_SYSTEM §7 EstimateValue: "≈ 3 h 40 min" plus the word "estimate", never styled like a record. */
export function Estimate({ value, format }: { value: number | null; format: (n: number) => string }) {
  if (value === null) return <span className="text-muted">{d.unknown}</span>;
  return (
    <span className="tabular-nums">
      ≈ {format(value)} <span className="text-sm text-muted">({d.estimate})</span>
    </span>
  );
}
