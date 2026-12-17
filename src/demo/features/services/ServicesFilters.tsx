import { d } from '../../../i18n/demo.en';
import { listRoutes } from '../../adapters/catalogue';
import { CheckboxGroup } from '../../components/CheckboxGroup';
import { SelectField } from '../../components/SelectField';
import type { PlaceCategory } from '../../fixtures/types';
import { CATEGORIES, DISTANCES } from './options';

export function ServicesFilters({
  route,
  distance,
  categories,
  onChange,
}: {
  route: string;
  distance: number;
  categories: PlaceCategory[];
  onChange: (patch: { route?: string; distance?: number; categories?: PlaceCategory[] }) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SelectField
        id="services-route"
        label={d.services.route}
        value={route}
        onChange={(e) => onChange({ route: e.target.value })}
        options={listRoutes().map((r) => ({ value: r.slug, label: r.name }))}
      />
      <SelectField
        id="services-distance"
        label={d.services.distance}
        value={String(distance)}
        onChange={(e) => onChange({ distance: Number(e.target.value) })}
        options={DISTANCES.map((km) => ({ value: String(km), label: `${km} km` }))}
      />
      <CheckboxGroup
        legend={d.services.categories}
        options={CATEGORIES.map((c) => ({ value: c, label: d.services.category[c] }))}
        selected={categories}
        onToggle={(c) =>
          onChange({
            categories: categories.includes(c) ? categories.filter((x) => x !== c) : [...categories, c],
          })
        }
      />
    </div>
  );
}
