import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/Button';
import { ErrorSummary } from '../../../components/ErrorSummary';
import { Field } from '../../../components/Field';
import { d } from '../../../i18n/demo.en';
import { CheckboxGroup } from '../../components/CheckboxGroup';
import { SelectField } from '../../components/SelectField';
import type { Interest, Season, StartPoint } from '../../fixtures/types';
import type {
  MotorcycleType,
  Preferences,
  RiderExperience,
  SurfacePreference,
} from '../../recommendations/types';
import { OPTIONS } from '../explore/filters';
import { DEFAULT_PREFERENCES, validatePreferences } from './preferences-schema';

const opts = <K extends string>(labels: Record<K, string>) =>
  (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] }));

export function PreferencesForm({ onSubmit }: { onSubmit: (p: Preferences) => void }) {
  const [p, setP] = useState(DEFAULT_PREFERENCES);
  const [days, setDays] = useState(String(DEFAULT_PREFERENCES.days));
  const [budget, setBudget] = useState(String(DEFAULT_PREFERENCES.budgetNpr));
  const [errors, setErrors] = useState<{ days?: string; budget?: string }>({});
  const [attempt, setAttempt] = useState(0);

  function submit(e: FormEvent) {
    e.preventDefault();
    const v = validatePreferences({ days, budget });
    const found = {
      days: v.errors.days && d.recommend.daysError,
      budget: v.errors.budget && d.recommend.budgetError,
    };
    setErrors(found);
    if (found.days || found.budget) return setAttempt((n) => n + 1);
    onSubmit({ ...p, days: v.days, budgetNpr: v.budget });
  }

  const summary = [
    errors.days && { field: 'pref-days', message: errors.days },
    errors.budget && { field: 'pref-budget', message: errors.budget },
  ].filter((x): x is { field: string; message: string } => Boolean(x));

  return (
    <form onSubmit={submit} noValidate aria-label={d.recommend.form} className="flex flex-col gap-5">
      <ErrorSummary attempt={attempt} errors={summary} />
      <SelectField
        id="pref-start"
        label={d.recommend.start}
        value={p.start}
        onChange={(e) => setP({ ...p, start: e.target.value as StartPoint })}
        options={opts(d.starts)}
      />
      <Field
        id="pref-days"
        label={d.recommend.days}
        type="number"
        inputMode="numeric"
        min={1}
        max={30}
        value={days}
        error={errors.days}
        onChange={(e) => setDays(e.target.value)}
        className="w-32 tabular-nums"
      />
      <Field
        id="pref-budget"
        label={d.recommend.budget}
        type="number"
        inputMode="numeric"
        min={1000}
        step={1000}
        value={budget}
        error={errors.budget}
        onChange={(e) => setBudget(e.target.value)}
        className="w-44 tabular-nums"
      />
      <SelectField
        id="pref-experience"
        label={d.recommend.experience}
        value={p.experience}
        onChange={(e) => setP({ ...p, experience: e.target.value as RiderExperience })}
        options={opts(d.recommend.experiences)}
      />
      <SelectField
        id="pref-surface"
        label={d.recommend.surface}
        value={p.surface}
        onChange={(e) => setP({ ...p, surface: e.target.value as SurfacePreference })}
        options={opts(d.recommend.surfaces)}
      />
      <SelectField
        id="pref-season"
        label={d.recommend.season}
        value={p.season}
        onChange={(e) => setP({ ...p, season: e.target.value as Season })}
        options={opts(d.seasons)}
      />
      <SelectField
        id="pref-motorcycle"
        label={d.recommend.motorcycle}
        hint={d.recommend.motorcycleHint}
        value={p.motorcycle}
        onChange={(e) => setP({ ...p, motorcycle: e.target.value as MotorcycleType })}
        options={opts(d.recommend.motorcycles)}
      />
      <CheckboxGroup
        legend={d.recommend.interests}
        options={OPTIONS.INTERESTS.map((x) => ({ value: x, label: d.interests[x] }))}
        selected={p.interests}
        onToggle={(i: Interest) =>
          setP({
            ...p,
            interests: p.interests.includes(i) ? p.interests.filter((x) => x !== i) : [...p.interests, i],
          })
        }
      />
      <Button type="submit" className="self-start">
        {d.recommend.submit}
      </Button>
    </form>
  );
}
