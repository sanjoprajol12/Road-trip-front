import type { Condition } from '../../fixtures/types';

// Road report checks (MRN-09). The live API repeats every one of them; this only gives early feedback.
export interface ReportDraft {
  route: string;
  segment: string;
  observedOn: string;
  condition: Condition | '';
  summary: string;
  motorcycle: string;
}

export type ReportErrors = Partial<
  Record<'route' | 'segment' | 'observedOn' | 'condition' | 'summary', 'required' | 'future' | 'length'>
>;

export function validateReport(r: ReportDraft, today: string): ReportErrors {
  const e: ReportErrors = {};
  if (!r.route) e.route = 'required';
  if (!r.segment) e.segment = 'required';
  if (!r.observedOn) e.observedOn = 'required';
  else if (r.observedOn > today) e.observedOn = 'future';
  if (!r.condition) e.condition = 'required';
  const len = r.summary.trim().length;
  if (len < 10 || len > 500) e.summary = 'length';
  return e;
}
