import type { ReactNode } from 'react';
import { DemoBadge } from './DemoBadge';

/** Page heading for preview pages: the one h1, an intro, and the demonstration label. */
export function PageIntro({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3">
      <DemoBadge />
      <h1 className="font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[0.95] font-bold uppercase">
        {title}
      </h1>
      {intro && <p className="max-w-[68ch] text-lg text-muted">{intro}</p>}
      {children}
    </header>
  );
}
