import { useNavigate } from 'react-router';
import { Button } from '../../../components/Button';
import { StatusPanel } from '../../../components/StatusPanel';
import { d, exclusionText, relaxationText } from '../../../i18n/demo.en';
import type { RecommendationResult } from '../../recommendations/types';
import { useTrip } from '../trips/useTrip';
import { RecommendationCard } from './RecommendationCard';

export function RecommendationResults({ result }: { result: RecommendationResult | null }) {
  const { trip, dispatch } = useTrip();
  const navigate = useNavigate();
  if (!result) return <p className="text-muted">{d.recommend.initial}</p>;

  function compareTop() {
    for (const slug of trip.compare) dispatch({ type: 'toggleCompare', slug });
    for (const r of result!.recommendations.slice(0, 3))
      dispatch({ type: 'toggleCompare', slug: r.destination.slug });
    navigate('/demo/compare');
  }

  return (
    <section aria-labelledby="rec-results" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="rec-results" tabIndex={-1} className="text-2xl font-semibold">
          {d.recommend.resultsTitle}
        </h2>
        <p className="text-sm text-muted">{d.recommend.rules(result.rulesVersion)}</p>
      </div>
      {result.recommendations.length === 0 ? (
        <StatusPanel kind="notice" title={d.recommend.none}>
          <p>{d.recommend.noneBody}</p>
          {result.relaxations.length > 0 && (
            <>
              <p className="mt-2 font-semibold text-ink">{d.recommend.relaxTitle}</p>
              <ul className="list-disc pl-5">
                {result.relaxations.map((r) => (
                  <li key={r.code}>{relaxationText(r)}</li>
                ))}
              </ul>
            </>
          )}
        </StatusPanel>
      ) : (
        <>
          {result.recommendations.length >= 2 && (
            <Button variant="secondary" className="self-start" onClick={compareTop}>
              {d.recommend.compareThese}
            </Button>
          )}
          <ol className="flex flex-col gap-6">
            {result.recommendations.map((item, i) => (
              <li key={item.destination.slug}>
                <RecommendationCard item={item} rank={i + 1} />
              </li>
            ))}
          </ol>
        </>
      )}
      {result.excluded.length > 0 && (
        <section aria-labelledby="rec-excluded">
          <h3 id="rec-excluded" className="text-lg font-semibold">
            {d.recommend.excludedTitle}
          </h3>
          <ul className="mt-2 flex flex-col gap-1">
            {result.excluded.map((e) => (
              <li key={e.destination.slug}>
                <span className="font-semibold">{e.destination.name}</span>
                <span className="text-muted">: {exclusionText[e.reason]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
