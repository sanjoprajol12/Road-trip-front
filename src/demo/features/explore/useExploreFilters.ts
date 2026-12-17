import { useSearchParams } from 'react-router';
import { EMPTY_FILTERS, filtersFromParams, paramsFromFilters, type ExploreFilters } from './filters';

export function useExploreFilters() {
  const [params, setParams] = useSearchParams();
  const filters = filtersFromParams(params);
  const view = params.get('view') === 'map' ? 'map' : 'list';
  const write = (next: ExploreFilters, nextView = view) => {
    const p = paramsFromFilters(next);
    if (nextView === 'map') p.set('view', 'map');
    setParams(p, { replace: true });
  };
  return {
    filters,
    view,
    update: (patch: Partial<ExploreFilters>) => write({ ...filters, ...patch }),
    setView: (v: 'list' | 'map') => write(filters, v),
    clear: () => write(EMPTY_FILTERS),
    active: paramsFromFilters(filters).toString() !== '',
  } as const;
}
