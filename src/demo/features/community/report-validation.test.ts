import { describe, expect, it } from 'vitest';
import { validateReport } from './report-validation';

const ok = {
  route: 'r',
  segment: 's',
  observedOn: '2026-12-01',
  condition: 'good' as const,
  summary: 'Dry and clear road',
  motorcycle: '',
};

describe('road report validation', () => {
  it('accepts a complete report', () => {
    expect(validateReport(ok, '2026-12-07')).toEqual({});
  });
  it('refuses future dates, short text and missing choices', () => {
    expect(
      validateReport(
        { ...ok, observedOn: '2026-12-08', summary: 'short', condition: '', segment: '' },
        '2026-12-07',
      ),
    ).toEqual({
      observedOn: 'future',
      summary: 'length',
      condition: 'required',
      segment: 'required',
    });
  });
});
