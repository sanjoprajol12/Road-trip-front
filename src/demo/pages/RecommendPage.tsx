import { useState } from 'react';
import { d } from '../../i18n/demo.en';
import { listDestinations, listRoutes } from '../adapters/catalogue';
import { PageIntro } from '../components/PageIntro';
import { REPORTS } from '../fixtures/reports';
import { PreferencesForm } from '../features/recommend/PreferencesForm';
import { RecommendationResults } from '../features/recommend/RecommendationResults';
import { recommend } from '../recommendations/engine';
import type { RecommendationResult } from '../recommendations/types';

export function Component() {
  const [result, setResult] = useState<RecommendationResult | null>(null);
  return (
    <div className="flex flex-col gap-8">
      <PageIntro title={d.recommend.title} intro={d.recommend.intro} />
      <div className="grid gap-10 lg:grid-cols-[22rem_1fr]">
        <PreferencesForm
          onSubmit={(p) => {
            setResult(
              recommend(p, { destinations: listDestinations(), routes: listRoutes(), reports: REPORTS }),
            );
            requestAnimationFrame(() => document.getElementById('rec-results')?.focus());
          }}
        />
        <RecommendationResults result={result} />
      </div>
    </div>
  );
}
