import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/Button';
import { d } from '../../../i18n/demo.en';
import { CheckboxGroup } from '../../components/CheckboxGroup';
import { SelectField } from '../../components/SelectField';
import type { Difficulty, Season, StartPoint } from '../../fixtures/types';
import { OPTIONS, type ExploreFilters as Filters } from './filters';

// Filter panel: always visible from the `lg` breakpoint, behind a button on phones (the "mobile drawer").
export function ExploreFilters({
  filters,
  update,
  clear,
  active,
}: {
  filters: Filters;
  update: (patch: Partial<Filters>) => void;
  clear: () => void;
  active: boolean;
}) {
  const [open, setOpen] = useState(false);
  const number = (v: string) => (v === '' ? null : Math.max(1, Math.floor(Number(v)) || 1));
  return (
    <aside aria-label={d.explore.filters} className="flex flex-col gap-4">
      <Button
        variant="secondary"
        className="lg:hidden"
        aria-expanded={open}
        aria-controls="explore-filter-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <SlidersHorizontal aria-hidden="true" size={20} strokeWidth={1.75} />
        {open ? d.explore.hideFilters : d.explore.showFilters}
      </Button>
      <div id="explore-filter-panel" className={`${open ? 'flex' : 'hidden'} flex-col gap-5 lg:flex`}>
        <div className="flex flex-col gap-1">
          <label htmlFor="explore-q" className="font-semibold">
            {d.explore.search}
          </label>
          <input
            id="explore-q"
            type="search"
            value={filters.q}
            onChange={(e) => update({ q: e.target.value })}
            className="min-h-11 rounded-sm border border-line-strong bg-page px-3 text-base"
          />
        </div>
        <SelectField
          id="explore-start"
          label={d.explore.start}
          value={filters.start}
          onChange={(e) => update({ start: e.target.value as StartPoint })}
          options={(['kathmandu', 'pokhara'] as const).map((s) => ({ value: s, label: d.starts[s] }))}
        />
        <NumberInput
          id="explore-days"
          label={d.explore.maxDays}
          value={filters.days}
          onChange={(v) => update({ days: number(v) })}
        />
        <NumberInput
          id="explore-budget"
          label={d.explore.maxBudget}
          value={filters.budget}
          step={1000}
          onChange={(v) => update({ budget: number(v) })}
        />
        <SelectField
          id="explore-difficulty"
          label={d.explore.difficulty}
          value={filters.difficulty ?? ''}
          onChange={(e) => update({ difficulty: (e.target.value || null) as Difficulty | null })}
          options={[
            { value: '', label: d.explore.anyDifficulty },
            ...OPTIONS.DIFFICULTIES.map((x) => ({ value: x, label: d.difficulty[x] })),
          ]}
        />
        <SelectField
          id="explore-season"
          label={d.explore.season}
          value={filters.season ?? ''}
          onChange={(e) => update({ season: (e.target.value || null) as Season | null })}
          options={[
            { value: '', label: d.explore.anySeason },
            ...OPTIONS.SEASONS.map((x) => ({ value: x, label: d.seasons[x] })),
          ]}
        />
        <CheckboxGroup
          legend={d.explore.interests}
          options={OPTIONS.INTERESTS.map((x) => ({ value: x, label: d.interests[x] }))}
          selected={filters.interests}
          onToggle={(i) =>
            update({
              interests: filters.interests.includes(i)
                ? filters.interests.filter((x) => x !== i)
                : [...filters.interests, i],
            })
          }
        />
        {active && (
          <Button variant="quiet" className="self-start" onClick={clear}>
            {d.explore.clear}
          </Button>
        )}
      </div>
    </aside>
  );
}

function NumberInput({
  id,
  label,
  value,
  step = 1,
  onChange,
}: {
  id: string;
  label: string;
  value: number | null;
  step?: number;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        step={step}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-40 rounded-sm border border-line-strong bg-page px-3 text-base tabular-nums"
      />
    </div>
  );
}
