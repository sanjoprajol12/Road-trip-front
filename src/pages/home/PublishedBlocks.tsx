import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
export function PublishedBlocks() {
  const q = useQuery({
    queryKey: ['homepage'],
    queryFn: ({ signal }) =>
      Promise.all(
        ['notice', 'home'].map((kind) =>
          apiGet<{ data: components['schemas']['Article'][] }>('/content?kind=' + kind, signal),
        ),
      ),
    retry: false,
    refetchInterval: 60000,
  });
  return (
    <>
      {q.data
        ?.flatMap((r) => r.data)
        .map((v) => (
          <section
            key={v.id}
            className={
              v.kind === 'notice'
                ? 'mt-6 border-l-4 border-crimson bg-surface-subtle p-4'
                : 'mt-10 max-w-prose border-t border-line pt-6'
            }
          >
            <h2 className="font-display text-3xl font-bold">{v.title}</h2>
            <p className="mt-3 whitespace-pre-line">{v.body}</p>
          </section>
        ))}
    </>
  );
}
