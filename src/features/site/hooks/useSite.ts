import { useQuery } from '@tanstack/react-query';
import { getSite } from '../services/get-site.service';

export const SITE_KEY = ['site'] as const;

export function useSite(enabled = true, refetchInterval: number | false = false) {
  return useQuery({
    queryKey: SITE_KEY,
    queryFn: ({ signal }) => getSite(signal),
    staleTime: 60_000,
    retry: false,
    enabled,
    refetchInterval,
  });
}

/** True only when the API runs RIDER_EMAIL_VERIFICATION_MODE=local-demo (a local machine, never production). */
export const useLocalEmailDemo = (enabled = true) =>
  useSite(enabled).data?.riderEmailVerification === 'local-demo';
