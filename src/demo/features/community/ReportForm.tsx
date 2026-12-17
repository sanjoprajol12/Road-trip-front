import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/Button';
import { ErrorSummary } from '../../../components/ErrorSummary';
import { Field } from '../../../components/Field';
import { TextAreaField } from '../../../components/TextAreaField';
import { d } from '../../../i18n/demo.en';
import { getRoute, listRoutes } from '../../adapters/catalogue';
import { SelectField } from '../../components/SelectField';
import type { Condition } from '../../fixtures/types';
import { validateReport, type ReportDraft, type ReportErrors } from './report-validation';

const IDS = {
  route: 'rep-route',
  segment: 'rep-segment',
  observedOn: 'rep-date',
  condition: 'rep-condition',
  summary: 'rep-summary',
} as const;
const message = (kind: NonNullable<ReportErrors[keyof ReportErrors]>) =>
  kind === 'future'
    ? d.community.form.futureDate
    : kind === 'length'
      ? d.community.form.summaryLength
      : d.community.form.required;

export function ReportForm({ initialRoute, onSubmitted }: { initialRoute: string; onSubmitted: () => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const [r, setR] = useState<ReportDraft>({
    route: initialRoute,
    segment: '',
    observedOn: today,
    condition: '',
    summary: '',
    motorcycle: '',
  });
  const [errors, setErrors] = useState<ReportErrors>({});
  const [attempt, setAttempt] = useState(0);
  const segments = getRoute(r.route)?.segments ?? [];

  function submit(e: FormEvent) {
    e.preventDefault();
    const found = validateReport(r, today);
    setErrors(found);
    if (Object.keys(found).length) return setAttempt((n) => n + 1);
    onSubmitted();
  }

  const summary = (Object.keys(IDS) as (keyof typeof IDS)[])
    .filter((k) => errors[k])
    .map((k) => ({ field: IDS[k], message: message(errors[k]!) }));
  const err = (k: keyof typeof IDS) => (errors[k] ? message(errors[k]) : undefined);

  return (
    <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5">
      <ErrorSummary attempt={attempt} errors={summary} />
      <SelectField
        id={IDS.route}
        label={d.community.form.route}
        value={r.route}
        onChange={(e) => setR({ ...r, route: e.target.value, segment: '' })}
        options={[{ value: '', label: '—' }, ...listRoutes().map((x) => ({ value: x.slug, label: x.name }))]}
        error={err('route')}
      />
      <SelectField
        id={IDS.segment}
        label={d.community.form.segment}
        value={r.segment}
        onChange={(e) => setR({ ...r, segment: e.target.value })}
        options={[
          { value: '', label: '—' },
          ...segments.map((s) => ({ value: s.id, label: `${s.from} → ${s.to}` })),
        ]}
        error={err('segment')}
      />
      <Field
        id={IDS.observedOn}
        type="date"
        label={d.community.form.observedOn}
        value={r.observedOn}
        max={today}
        error={err('observedOn')}
        onChange={(e) => setR({ ...r, observedOn: e.target.value })}
        className="w-48"
      />
      <SelectField
        id={IDS.condition}
        label={d.community.form.condition}
        value={r.condition}
        onChange={(e) => setR({ ...r, condition: e.target.value as Condition | '' })}
        options={[
          { value: '', label: '—' },
          ...(Object.keys(d.conditions) as Condition[]).map((c) => ({ value: c, label: d.conditions[c] })),
        ]}
        error={err('condition')}
      />
      <TextAreaField
        id={IDS.summary}
        label={d.community.form.summary}
        hint={d.community.form.summaryHint}
        value={r.summary}
        error={err('summary')}
        maxLength={500}
        rows={4}
        onChange={(e) => setR({ ...r, summary: e.target.value })}
      />
      <Field
        id="rep-motorcycle"
        label={d.community.form.motorcycle}
        value={r.motorcycle}
        maxLength={60}
        onChange={(e) => setR({ ...r, motorcycle: e.target.value })}
      />
      <Button type="submit" className="self-start">
        {d.community.form.submit}
      </Button>
    </form>
  );
}
