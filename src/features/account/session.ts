import { useQuery, type QueryClient } from '@tanstack/react-query';
import { apiGet, apiSend } from '../../lib/api/client';
import type { components, paths } from '../../lib/api/schema';

// The signed-in rider (S1.4-P1): GET /auth/session gives the rider (or null) and the CSRF token that every
// state-changing request must send (TD-09). The API decides everything; the site only shows the state.
// Types are generated from the API's OpenAPI document, never written by hand.
export type RiderSession = components['schemas']['RiderSessionState']['data'];
export type Rider = components['schemas']['RiderSelf'];

export type Profile = components['schemas']['RiderProfile']['data'];
export type ProfileUpdate = NonNullable<
  paths['/api/v1/me/profile']['patch']['requestBody']
>['content']['application/json'];

export const SESSION_KEY = ['rider', 'session'] as const;
export const PROFILE_KEY = ['rider', 'profile'] as const;
export const SESSIONS_KEY = ['rider', 'sessions'] as const;
export type Device = components['schemas']['SessionList']['data'][number];
export const ACTIVITY_KEY = ['rider', 'login-activity'] as const;
export type SignInAttempt = components['schemas']['LoginActivity']['data'][number];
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

/** S1.4-P6: this rider's profile (J3). Not cached between visits: always read fresh when the page opens. */
export function useProfile() {
  return useQuery({
    queryKey: PROFILE_KEY,
    queryFn: ({ signal }) =>
      apiGet<components['schemas']['RiderProfile']>('/me/profile', signal).then((r) => r.data),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** S1.4-P8: the devices where this rider is signed in, read fresh each time the page opens. */
export function useDevices() {
  return useQuery({
    queryKey: SESSIONS_KEY,
    queryFn: ({ signal }) =>
      apiGet<components['schemas']['SessionList']>('/me/sessions', signal).then((r) => r.data),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** S1.4-P9: the last 20 sign-in attempts on this account, newest first; read fresh each time. */
export function useLoginActivity() {
  return useQuery({
    queryKey: ACTIVITY_KEY,
    queryFn: ({ signal }) =>
      apiGet<components['schemas']['LoginActivity']>('/me/login-activity', signal).then((r) => r.data),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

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
  // S1.4-P7: other sessions end; this one gets a new id and CSRF token (returned).
  changePassword: (currentPassword: string, newPassword: string, csrf: string | null) =>
    apiSend<components['schemas']['CsrfToken']>(
      'PUT',
      '/me/password',
      { currentPassword, newPassword },
      csrf,
    ).then((r) => r.data),
  // S1.4-P6: a taken username answers 409 with the error on the `username` field.
  updateProfile: (body: ProfileUpdate, csrf: string | null) =>
    apiSend<components['schemas']['RiderProfile']>('PATCH', '/me/profile', body, csrf).then((r) => r.data),
  // S1.4-P8: sign out one device (another rider's or an ended session answers 404), or every other one.
  signOutDevice: (id: string, csrf: string | null) =>
    apiSend<void>('DELETE', `/me/sessions/${encodeURIComponent(id)}`, undefined, csrf),
  signOutOtherDevices: (csrf: string | null) =>
    apiSend<void>('DELETE', '/me/sessions/others', undefined, csrf),
};
