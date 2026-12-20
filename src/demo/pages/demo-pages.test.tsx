import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { demoRoutes } from '../routes';

// The college demonstration preview: every page renders with its demonstration label, and the main
// interactions work without any network request.
function open(path: string) {
  const router = createMemoryRouter(demoRoutes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

const PATHS = [
  '/demo',
  '/demo/explore',
  '/demo/destinations/bandipur',
  '/demo/routes/kathmandu-daman',
  '/demo/compare',
  '/demo/find-a-ride',
  '/demo/along-my-route',
  '/demo/experiences',
  '/demo/experiences/x-1',
  '/demo/report',
  '/demo/events',
  '/demo/events/e-2',
  '/demo/safety',
  '/demo/rides',
  '/demo/rides/sample',
  '/demo/status',
];

describe('demo preview pages', () => {
  it.each(PATHS)('%s renders one h1 and the demonstration labels', async (path) => {
    open(path);
    // Cold lazy imports can exceed Testing Library's default wait on busy CI workers.
    expect(await screen.findAllByRole('heading', { level: 1 }, { timeout: 3000 })).toHaveLength(1);
    expect(screen.getByText('Product preview', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getAllByText(/Demonstration data/).length).toBeGreaterThan(0);
  });

  it('never shows an unpublished destination', async () => {
    open('/demo/destinations/rara-draft');
    expect(await screen.findByText('Destination not found')).toBeInTheDocument();
  });

  it('explore filters come from the address and can be cleared', async () => {
    open('/demo/explore?difficulty=demanding');
    expect(await screen.findByRole('heading', { name: '2 destinations' })).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!);
    expect(await screen.findByRole('heading', { name: '6 destinations' })).toBeInTheDocument();
  });

  it('recommendations explain results and exclusions', async () => {
    open('/demo/find-a-ride');
    await userEvent.selectOptions(await screen.findByLabelText('Riding experience'), 'beginner');
    await userEvent.click(screen.getByRole('button', { name: 'Show recommendations' }));
    expect(await screen.findByRole('heading', { name: 'Recommendations' })).toBeInTheDocument();
    const excluded = screen.getByRole('region', { name: 'Not recommended, and why' });
    expect(within(excluded).getByText(/Kalinchowk/)).toBeInTheDocument();
    expect(within(excluded).getAllByText(/beyond the experience you chose/).length).toBeGreaterThan(0);
  });

  it('refuses an invalid number of days with a linked summary', async () => {
    open('/demo/find-a-ride');
    const days = await screen.findByLabelText('Days available, there and back');
    await userEvent.clear(days);
    await userEvent.type(days, '0');
    await userEvent.click(screen.getByRole('button', { name: 'Show recommendations' }));
    expect(screen.getByRole('link', { name: 'Enter between 1 and 30 days.' })).toBeInTheDocument();
  });

  it('the trip planner adds and reorders stops in memory', async () => {
    open('/demo/rides/sample');
    await userEvent.type(await screen.findByLabelText('Stop'), 'Dumre');
    await userEvent.click(screen.getByRole('button', { name: 'Add stop' }));
    expect(await screen.findByText('Dumre')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Move Dumre up' }));
    const names = screen.getAllByRole('listitem').map((li) => li.textContent ?? '');
    expect(names.findIndex((n) => n.startsWith('Dumre'))).toBeLessThan(
      names.findIndex((n) => n.startsWith('Bandipur')),
    );
  });

  it('the road report form validates, then shows the moderation path without sending anything', async () => {
    open('/demo/report?route=kathmandu-daman');
    await userEvent.click(await screen.findByRole('button', { name: 'Submit for review' }));
    expect(screen.getAllByRole('link', { name: 'Choose a value.' })).toHaveLength(2);
    await userEvent.selectOptions(screen.getByLabelText('Segment'), 'kd-3');
    await userEvent.selectOptions(screen.getByLabelText('Condition'), 'muddy');
    await userEvent.type(screen.getByLabelText('What you saw'), 'Muddy patch near the top');
    await userEvent.click(screen.getByRole('button', { name: 'Submit for review' }));
    expect(await screen.findByRole('heading', { name: 'Preview: report not sent' })).toBeInTheDocument();
  });
});
