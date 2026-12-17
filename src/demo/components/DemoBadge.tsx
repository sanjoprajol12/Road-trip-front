import { FlaskConical } from 'lucide-react';
import { d } from '../../i18n/demo.en';

/** The label on every block of fixture data (DESIGN_SYSTEM §12: placeholder content never passes as real). */
export function DemoBadge({ label = d.preview.badge }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 self-start rounded-sm border border-line-strong px-2 py-0.5 text-xs font-semibold tracking-[0.06em] text-muted uppercase">
      <FlaskConical aria-hidden="true" size={14} strokeWidth={1.75} />
      {label}
    </span>
  );
}
