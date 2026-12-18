import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { useRiderSession } from '../account/session';
export function useSaved() {
  const id = useRiderSession().data?.rider?.id;
  return useQuery({
    queryKey: ['travel', 'saved', id],
    queryFn: ({ signal }) =>
      apiGet<{ data: components['schemas']['SavedItem'][] }>('/me/saved', signal).then((r) => r.data),
    enabled: !!id,
    gcTime: 0,
  });
}
