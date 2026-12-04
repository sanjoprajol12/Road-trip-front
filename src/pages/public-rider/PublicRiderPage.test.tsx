import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { err, json, mockApi, renderAt } from '../../test/render';
import { Component } from './PublicRiderPage';

it('shows a public profile with the joined month and no-bio state', async () => {
  mockApi({
    'GET /riders/test_rider': () =>
      json(200, {
        data: {
          displayName: 'Test rider',
          username: 'test_rider',
          homeCity: 'Pokhara',
          bio: null,
          joinedMonth: '2026-02',
        },
      }),
  });
  renderAt('/riders/:username', <Component />, ['/riders/test_rider']);
  expect(await screen.findByRole('heading', { name: 'Test rider' })).toBeInTheDocument();
  expect(screen.getByText('February 2026')).toHaveAttribute('datetime', '2026-02');
  expect(screen.getByText('This rider hasn’t added a bio yet.')).toBeInTheDocument();
});

it('renders the site not-found page for a missing profile', async () => {
  mockApi({ 'GET /riders/missing': () => err(404, 'not_found') });
  renderAt('/riders/:username', <Component />, ['/riders/missing']);
  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
});
