import type { ReactNode } from 'react';

// DESIGN_SYSTEM §2/§7 RouteLine: checkpoints joined by a thin line; nodes are crimson circles.
export function RouteLine({
  items,
  label,
}: {
  items: { key: string; title: string; detail?: ReactNode }[];
  label: string;
}) {
  return (
    <ol aria-label={label} className="relative flex flex-col">
      {items.map((item, i) => (
        <li key={item.key} className="relative flex gap-4 pb-6 last:pb-0">
          {i < items.length - 1 && (
            <span aria-hidden="true" className="absolute top-4 left-[7px] h-full w-0.5 bg-crimson/40" />
          )}
          <span
            aria-hidden="true"
            className="relative mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-crimson bg-page"
          />
          <div>
            <p className="font-semibold">{item.title}</p>
            {item.detail && <div className="text-sm text-muted">{item.detail}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
