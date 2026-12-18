import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';
import { useComparison } from './Compare';

vi.mock('../../lib/api/client', () => ({
  apiGet: async (path: string) => ({
    data: path.endsWith('/services')
      ? [{ kind: 'fuel' }]
      : path.startsWith('/routes/')
        ? {
            km: 17,
            minutes: null,
            difficulty: 'easy',
            season: null,
            segments: [{ track: [], surface: null }],
            services: [],
          }
        : {
            id: 'place',
            province: 'Koshi',
            facts: [{ kind: 'expense', detail: 'NPR 200', source: 'Visitor centre', confirmed: null }],
          },
  }),
}));

function Directory({ kind }: { kind: 'routes' | 'destinations' }) {
  const comparison = useComparison(kind);
  return (
    <>
      {comparison.panel}
      {['A', 'B', 'C', 'D'].map((name) => (
        <div key={name}>{comparison.toggle({ slug: name, name })}</div>
      ))}
    </>
  );
}
async function choose(kind: 'routes' | 'destinations') {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Directory kind={kind} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const boxes = screen.getAllByRole('checkbox');
  for (const box of boxes.slice(0, 2)) await user.click(box);
  return { user, boxes };
}
it('distinguishes missing route data and allows replacement at the three option limit', async () => {
  const { user, boxes } = await choose('routes');
  expect(await screen.findAllByText('0 / 1')).toHaveLength(2);
  expect(screen.getAllByText('Unknown').length).toBeGreaterThan(1);
  await user.click(boxes[2]!);
  expect(boxes[3]).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Remove A' }));
  expect(boxes[3]).toBeEnabled();
});
it('shows attributed expenses and available destination services', async () => {
  await choose('destinations');
  expect(await screen.findAllByText(/NPR 200 · Visitor centre · Never confirmed/)).toHaveLength(2);
  expect(screen.getAllByText('Fuel')).toHaveLength(2);
});
