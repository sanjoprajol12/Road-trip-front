import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-semibold text-crimson-deep underline underline-offset-4 hover:text-ink">
      {children}
    </Link>
  );
}

/** A link styled as the page's one primary action (DESIGN_SYSTEM §2 principle 4). */
export function PrimaryLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-crimson bg-crimson px-4 font-semibold text-white hover:bg-crimson-deep"
    >
      {children}
    </Link>
  );
}

export function SecondaryLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-ink px-4 font-semibold text-ink hover:bg-surface-subtle"
    >
      {children}
    </Link>
  );
}
