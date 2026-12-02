import { useQuery, type QueryClient } from '@tanstack/react-query';
import { apiGet, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';

// The signed-in rider (S1.4-P1): GET /auth/session gives the rider (or null) and the CSRF token that every
// state-changing request must send (TD-09). The API decides everything; the site only shows the state.
// Types are generated from the API's OpenAPI document, never written by hand.
export type RiderSession = components['schemas']['RiderSessionState']['data'];
export type Rider = components['schemas']['RiderSelf'];

export const SESSION_KEY = ['rider', 'session'] as const;
export const signedOut: RiderSession = { rider: null, csrfToken: null };

const fetchSession = (signal?: AbortSignal) =>
  apiGet<components['schemas']['RiderSessionState']>('/auth/session', signal).then((r) => r.data);

export function useRiderSession() {
  return useQuery({
    queryKey: SESSION_KEY,
    queryFn: ({ signal }) => fetchSession(signal),
    staleTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Reads the session now (after signing in or out), so every component sees the new state at once. */
export const refreshSession = (client: QueryClient) =>
  client.fetchQuery({ queryKey: SESSION_KEY, queryFn: ({ signal }) => fetchSession(signal), staleTime: 0 });

export const setSession = (client: QueryClient, s: RiderSession) => client.setQueryData(SESSION_KEY, s);

// Plain calls, not TanStack mutations: a mutation keeps its input in the mutation cache, and some inputs are
// passwords or one-time tokens.
export const accountApi = {
  logout: (csrf: string | null) => apiSend<void>('POST', '/auth/logout', undefined, csrf),
  // S1.4-P3: confirm the email with the link's token; send a new confirmation link (signed in).
  verifyEmail: (token: string, csrf: string | null) =>
    apiSend<unknown>('POST', '/auth/email/verify', { token }, csrf),
  resendConfirmation: (csrf: string | null) =>
    apiSend<unknown>('POST', '/auth/email/resend', undefined, csrf),
  // S1.4-P5: the same answer for every email; a reset ends every session and clears this device's cookie.
  forgotPassword: (email: string, csrf: string | null) =>
    apiSend<unknown>('POST', '/auth/password/forgot', { email }, csrf),
  resetPassword: (token: string, password: string, csrf: string | null) =>
    apiSend<unknown>('POST', '/auth/password/reset', { token, password }, csrf),
};
