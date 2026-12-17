import { ClockAlert, History } from 'lucide-react';
import { d } from '../../i18n/demo.en';
import { ageInWords } from '../utils/age';
import { formatDate } from '../utils/format';
import { ageInDays, freshnessOf } from '../utils/freshness';

// DESIGN_SYSTEM §7 FreshnessTag: "observed 5 months ago · 12 Jun 2026". Ageing and outdated are marked with an
// icon and a word, never colour alone. The full date sits in <time>.
export function FreshnessTag({ date }: { date: string }) {
  const state = freshnessOf(date);
  const tone = state === 'fresh' ? 'text-muted' : state === 'ageing' ? 'text-warning' : 'text-muted';
  return (
    <span className={`inline-flex flex-wrap items-center gap-1 text-sm ${tone}`}>
      {state === 'ageing' && <ClockAlert aria-hidden="true" size={16} strokeWidth={1.75} />}
      {state === 'outdated' && <History aria-hidden="true" size={16} strokeWidth={1.75} />}
      {state !== 'fresh' && <span className="font-semibold">{d.freshness[state]}:</span>}
      <span>
        {d.freshness.observed(ageInWords(ageInDays(date)))} · <time dateTime={date}>{formatDate(date)}</time>
      </span>
    </span>
  );
}
