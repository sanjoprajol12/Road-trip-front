import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { json, mockApi, renderAt } from '../../test/render';
import { Component as Home } from './HomePage';

const ready = () => json(200, { data: { status: 'ready' } });

it('shows the public description and contact information as text', async () => {
  mockApi({
    'GET /health/ready': ready,
    'GET /site': () =>
      json(200, {
        data: {
          name: 'Ride East',
          tagline: 'Discover Nepal',
          description: '<b>Ride together</b>',
          contactEmail: 'team@example.test',
          contactPhone: '+977 123',
          address: 'Patan',
        },
      }),
  });
  renderAt('/', <Home />);
  await screen.findByRole('heading', { name: 'Discover Nepal' });
  expect(screen.getByText('Ride East')).toBeVisible();
  expect(screen.getByText('<b>Ride together</b>')).toBeVisible();
  expect(screen.getByRole('link', { name: 'team@example.test' })).toHaveAttribute(
    'href',
    'mailto:team@example.test',
  );
  expect(screen.getByText('+977 123')).toBeVisible();
  expect(screen.getByText('Patan')).toBeVisible();
});

it('keeps the default homepage available if settings fail', async () => {
  mockApi({ 'GET /health/ready': ready, 'GET /site': () => json(503, {}) });
  const { client } = renderAt('/', <Home />);
  await screen.findByText('Service available.');
  expect(client.getQueryState(['site'])?.status).toBe('error');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Plan better. Ride prepared.');
  expect(screen.queryByText('Contact')).toBeNull();
});

it('uses approved images, managed actions and card copy, and respects visibility', async () => {
  const id = '2781dcb6-e122-48eb-bd22-d267af90a67a';
  mockApi({
    'GET /site': () =>
      json(200, {
        data: {
          name: 'Valley rides',
          front: {
            images: { banner: id },
            labels: { primary: 'View rides', placesTitle: 'Rest stops' },
            links: { primary: 'events' },
            copy: { places: 'Plan a break.' },
            hidden: ['status', 'eventsCard', 'secondary'],
          },
          frontMedia: [{ id, alt: 'Valley at dawn', credit: 'Local rider' }],
        },
      }),
  });
  renderAt('/', <Home />);
  expect(await screen.findByRole('img', { name: 'Valley at dawn' })).toHaveAttribute(
    'src',
    '/api/v1/media/' + id + '/image',
  );
  expect(document.title).toBe('Valley rides');
  expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
    'href',
    window.location.origin + '/',
  );
  expect(document.head.querySelector('meta[property="og:image"]')).toHaveAttribute(
    'content',
    window.location.origin + '/api/v1/media/' + id + '/image',
  );
  expect(screen.getByRole('link', { name: 'View rides' })).toHaveAttribute('href', '/events');
  expect(screen.getByRole('link', { name: /Rest stops.*Plan a break/ })).toHaveAttribute('href', '/places');
  expect(screen.queryByText('Service status')).toBeNull();
  expect(screen.queryByText('Events')).toBeNull();
  expect(screen.queryByText('Routes')).toBeNull();
});
