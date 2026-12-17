import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { d } from '../../i18n/demo.en';
import { PageIntro } from '../components/PageIntro';
import { ModerationPreview } from '../features/community/ModerationPreview';
import { ReportForm } from '../features/community/ReportForm';

export function Component() {
  const [sent, setSent] = useState(false);
  const route = useSearchParams()[0].get('route') ?? '';
  return (
    <div className="flex flex-col gap-8">
      <PageIntro title={d.community.shareTitle} intro={d.community.shareIntro}>
        <p className="text-sm text-muted">{d.preview.notSaved}</p>
      </PageIntro>
      {sent ? (
        <ModerationPreview onAgain={() => setSent(false)} />
      ) : (
        <ReportForm
          initialRoute={route}
          onSubmitted={() => {
            setSent(true);
            requestAnimationFrame(() => document.getElementById('mod-title')?.focus());
          }}
        />
      )}
    </div>
  );
}
