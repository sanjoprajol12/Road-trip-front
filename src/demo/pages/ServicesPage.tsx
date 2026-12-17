import { useSearchParams } from 'react-router';
import { d } from '../../i18n/demo.en';
import { getRoute, listRoutes, placesAlong } from '../adapters/catalogue';
import { PageIntro } from '../components/PageIntro';
import type { PlaceCategory } from '../fixtures/types';
import { CATEGORIES, DISTANCES } from '../features/services/options';
import { ServicesFilters } from '../features/services/ServicesFilters';
import { ServicesList } from '../features/services/ServicesList';

export function Component() {
  const [params, setParams] = useSearchParams();
  const route = getRoute(params.get('route') ?? '')?.slug ?? listRoutes()[0]!.slug;
  const distance = DISTANCES.includes(Number(params.get('within'))) ? Number(params.get('within')) : 1;
  const categories = (params.get('show') ?? '')
    .split(',')
    .filter((c): c is PlaceCategory => CATEGORIES.includes(c as PlaceCategory));

  function onChange(patch: { route?: string; distance?: number; categories?: PlaceCategory[] }) {
    const p = new URLSearchParams({
      route: patch.route ?? route,
      within: String(patch.distance ?? distance),
    });
    const show = patch.categories ?? categories;
    if (show.length) p.set('show', show.join(','));
    setParams(p, { replace: true });
  }

  return (
    <div className="flex flex-col gap-8">
      <PageIntro title={d.services.title} intro={d.services.intro} />
      <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
        <ServicesFilters route={route} distance={distance} categories={categories} onChange={onChange} />
        <ServicesList places={placesAlong(route, distance, categories)} />
      </div>
    </div>
  );
}
