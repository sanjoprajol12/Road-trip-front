import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { json, mockApi, renderAt } from '../../test/render';
import { UnconfirmedBanner } from './UnconfirmedBanner';

const unconfirmed = () =>
  json(200, {
    data: {
      rider: {
        id: '00000000-0000-4000-8000-000000000001',
        email: 'pema@example.test',
        displayName: 'Pema',
        username: null,
        emailVerified: false,
        status: 'active',
        locale: 'en',
      },
      csrfToken: 'csrf',
    },
  });
const site = (mode: 'required' | 'local-demo') => () =>
  json(200, {
    data: { name: 'My Ride Nepal', registrationOpen: true, riderEmailVerification: mode },
  });

describe('UnconfirmedBanner (S1.4-P3, RIDER_EMAIL_VERIFICATION_MODE)', () => {
  it('required mode: asks the rider to confirm and offers a new link', async () => {
    mockApi({ 'GET /auth/session': unconfirmed, 'GET /site': site('required') });
    renderAt('/', <UnconfirmedBanner />);
    expect(await screen.findByText(/We sent a link to pema@example.test/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send a new link' })).toBeInTheDocument();
  });

  it('local demo mode: an honest notice instead of the blocking step, with no resend', async () => {
    mockApi({ 'GET /auth/session': unconfirmed, 'GET /site': site('local-demo') });
    renderAt('/', <UnconfirmedBanner />);
    expect(await screen.findByText(/Email delivery is switched off here/)).toBeInTheDocument();
    expect(screen.getByText(/Your address remains unconfirmed/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send a new link' })).toBeNull();
  });
});
