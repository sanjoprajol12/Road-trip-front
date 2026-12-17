import { useState, type FormEvent } from 'react';
import { Button } from '../../../../components/Button';
import { Field } from '../../../../components/Field';
import { d } from '../../../../i18n/demo.en';
import { SelectField } from '../../../components/SelectField';
import type { StopKind } from '../trip-state';

// Adds a stop by name (MRN-19: manual editing works without a routing provider).
export function WaypointForm({
  dayLabel,
  onAdd,
}: {
  dayLabel: string;
  onAdd: (name: string, kind: StopKind) => void;
}) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<StopKind>('ride');
  const [error, setError] = useState<string>();
  const id = `stop-${dayLabel.replace(/\s/g, '-').toLowerCase()}`;

  function submit(e: FormEvent) {
    e.preventDefault();
    const v = name.trim();
    if (v.length < 2 || v.length > 60) return setError(d.rides.stopError);
    setError(undefined);
    onAdd(v, kind);
    setName('');
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`${d.rides.addStop}: ${dayLabel}`}
      className="flex flex-wrap items-end gap-4"
    >
      <Field
        id={`${id}-name`}
        label={d.rides.stopName}
        value={name}
        error={error}
        maxLength={60}
        onChange={(e) => setName(e.target.value)}
      />
      <SelectField
        id={`${id}-kind`}
        label={d.rides.stopKind}
        value={kind}
        onChange={(e) => setKind(e.target.value as StopKind)}
        options={(Object.keys(d.rides.stopKinds) as StopKind[]).map((k) => ({
          value: k,
          label: d.rides.stopKinds[k],
        }))}
      />
      <Button type="submit" variant="secondary">
        {d.rides.addStop}
      </Button>
    </form>
  );
}
