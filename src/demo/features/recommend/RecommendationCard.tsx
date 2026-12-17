import { d, reasonText, tradeoffText } from '../../../i18n/demo.en';
import { TextLink } from '../../components/TextLink';
import type { Factor, Recommendation } from '../../recommendations/types';

const FACTORS: Factor[] = ['time', 'budget', 'interest', 'terrain', 'confidence'];

export function RecommendationCard({ item, rank }: { item: Recommendation; rank: number }) {
  return (
    <article
      aria-labelledby={`rec-${item.destination.slug}`}
      className="flex flex-col gap-3 border-t border-line pt-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`rec-${item.destination.slug}`} className="text-xl font-semibold">
          <span className="mr-2 font-display text-crimson tabular-nums">{rank}.</span>
          <TextLink to={`/demo/destinations/${item.destination.slug}`}>{item.destination.name}</TextLink>
        </h3>
        <p className="text-sm">
          <span className="font-semibold tabular-nums">
            {d.recommend.score} {item.score}/100
          </span>{' '}
          · {d.recommend.confidence[item.confidence]}
        </p>
      </div>
      <dl className="grid grid-cols-5 gap-2 text-center text-xs" aria-label={d.recommend.score}>
        {FACTORS.map((f) => (
          <div key={f} className="flex flex-col gap-1">
            <dt className="text-muted">{d.recommend.factors[f]}</dt>
            <dd className="tabular-nums">
              <span className="sr-only">{Math.round(item.factors[f] * 100)}%</span>
              <span aria-hidden="true" className="block h-1.5 rounded-sm bg-surface-sunken">
                <span
                  className="block h-1.5 rounded-sm bg-crimson"
                  style={{ width: `${Math.round(item.factors[f] * 100)}%` }}
                />
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h4 className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">{d.recommend.why}</h4>
          <ul className="mt-1 list-disc pl-5">
            {item.reasons.map((r) => (
              <li key={r.code}>{reasonText(r)}</li>
            ))}
          </ul>
        </div>
        {(item.tradeoffs.length > 0 || item.missing.length > 0) && (
          <div>
            <h4 className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
              {d.recommend.tradeoffs}
            </h4>
            <ul className="mt-1 list-disc pl-5">
              {item.tradeoffs.map((t) => (
                <li key={t.code}>{tradeoffText[t.code]}</li>
              ))}
              {item.missing.map((m) => (
                <li key={m}>
                  {d.recommend.missing}: {d.recommend.missingItems[m]}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}
