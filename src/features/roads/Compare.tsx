import { useState } from 'react';
import { Link } from 'react-router';
import { roads as s } from '../../i18n/roads';
import { Details, type Directory, type Choice } from './ComparisonDetails';
export function useComparison(directory: Directory) {
  const [items, set] = useState<Choice[]>([]);
  function remove(slug: string) {
    set((prev) => prev.filter((i) => i.slug !== slug));
  }
  function toggle({ slug, name }: Choice) {
    const checked = items.some((i) => i.slug === slug);
    return (
      <label className="inline-flex min-h-11 items-center gap-2 px-4">
        <input
          type="checkbox"
          aria-label={s.compare + ' ' + name}
          checked={checked}
          disabled={!checked && items.length >= 3}
          onChange={() =>
            checked ? remove(slug) : set((prev) => (prev.length < 3 ? [...prev, { slug, name }] : prev))
          }
        />
        {s.compare}
      </label>
    );
  }
  const panel = items.length > 0 && (
    <section className="my-6 rounded-md border border-line p-4 wrap-anywhere">
      <h2 className="font-display text-2xl font-bold" aria-live="polite">
        {s.compare} ({items.length}/3)
      </h2>
      <p>{items.length === 1 ? s.chooseMore : s.compareHint}</p>
      <div className={items.length === 3 ? 'grid gap-5 md:grid-cols-3' : 'grid gap-5 md:grid-cols-2'}>
        {items.map((item) => (
          <div key={item.slug} className="min-w-0">
            <h3 className="mt-3 font-bold">
              <Link className="underline" to={'/' + directory + '/' + item.slug}>
                {item.name}
              </Link>
            </h3>
            <button
              aria-label={s.removeChoice + ' ' + item.name}
              className="min-h-11 underline"
              onClick={() => remove(item.slug)}
            >
              {s.removeChoice}
            </button>
            {items.length > 1 && <Details directory={directory} item={item} />}
          </div>
        ))}
      </div>
    </section>
  );
  return { panel, toggle };
}
