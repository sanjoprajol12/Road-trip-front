import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { json, mockApi, renderAt } from '../../test/render';
import { Component as EventsPage, EventCard } from './EventsPage';

it('submits the selected route with a new event draft', async () => {
  const calls = mockApi({
    'GET /site': () => json(200, { data: {} }),
    'GET /auth/session': () => json(200, { data: { rider: { id: 'organizer' }, csrfToken: 'c1' } }),
    'GET /me/verification-claims?status=approved': () => json(200, { data: [{ kind: 'organizer' }] }),
    'GET /events?offset=0': () => json(200, { data: [] }),
    'GET /me/events?offset=0': () => json(200, { data: [] }),
    'GET /routes?q=Valley': () => json(200, { data: [{ id: 'valley-route', name: 'Valley Loop' }] }),
    'POST /me/events': () => json(200, { data: { id: 'new-event' } }),
  });
  renderAt('/events', <EventsPage />);
  await userEvent.click(await screen.findByText('Create event draft', { selector: 'summary' }));
  const search = screen.getByLabelText('Ride route (optional)');
  fireEvent.change(search, { target: { value: 'Valley' } });
  await userEvent.click(await screen.findByRole('button', { name: 'Valley Loop' }));

  fireEvent.change(screen.getByLabelText('Name', { exact: true }), { target: { value: 'Sunday ride' } });
  fireEvent.change(screen.getByLabelText('Overview'), { target: { value: 'Meet for a group ride.' } });
  fireEvent.change(screen.getByLabelText('Meeting point'), { target: { value: 'Trailhead' } });
  fireEvent.change(screen.getByLabelText('Start date and time (local)'), {
    target: { value: '2099-01-12T09:00' },
  });
  fireEvent.change(screen.getByLabelText('Number of places'), { target: { value: '8' } });
  await userEvent.click(screen.getByRole('button', { name: 'Create event draft' }));

  await waitFor(() =>
    expect(calls.find((call) => call.key === 'POST /me/events')?.body).toMatchObject({
      name: 'Sunday ride',
      routeId: 'valley-route',
      capacity: 8,
    }),
  );
});

it('lets an organizer remove the route from an upcoming event', async () => {
  const calls = mockApi({
    'GET /site': () => json(200, { data: {} }),
    'GET /auth/session': () => json(200, { data: { rider: { id: 'organizer' }, csrfToken: 'c1' } }),
    'PUT /me/events/sunday/route': () => json(200, { data: { id: 'sunday' } }),
  });
  renderAt(
    '/events',
    <EventCard
      eligible
      event={{
        id: 'sunday',
        name: 'Sunday ride',
        description: 'Group ride',
        meeting: 'Trailhead',
        starts: '2099-01-12T09:00:00Z',
        capacity: 8,
        private: false,
        approval: false,
        status: 'draft',
        announcement: null,
        host: true,
        joined: null,
        approved: 0,
        route: { name: 'Valley Loop', slug: 'valley-loop' },
      }}
    />,
  );
  await userEvent.click(await screen.findByText('Organizer', { selector: 'summary' }));
  await userEvent.click(screen.getByRole('button', { name: 'Change ride route' }));
  await userEvent.click(screen.getByRole('button', { name: 'Remove route' }));
  await waitFor(() =>
    expect(calls.find((call) => call.key === 'PUT /me/events/sunday/route')?.body).toEqual({ routeId: null }),
  );
});
