import { FlaskConical } from 'lucide-react';
import { d } from '../../i18n/demo.en';
import { PrimaryLink } from './TextLink';

/** On the real home page, only in demonstration builds: the way into /demo. */
export default function DemoEntryNotice() {
  return (
    <section
      aria-labelledby="demo-entry"
      className="mt-12 flex flex-col gap-3 rounded-md bg-night p-6 text-night-text"
    >
      <h2
        id="demo-entry"
        className="flex items-center gap-2 text-xs font-semibold tracking-[0.06em] text-marigold uppercase"
      >
        <FlaskConical aria-hidden="true" size={16} strokeWidth={1.75} />
        {d.preview.band}
      </h2>
      <p className="max-w-[68ch] text-night-muted">{d.preview.homeNotice}</p>
      <div>
        <PrimaryLink to="/demo">{d.preview.openPreview}</PrimaryLink>
      </div>
    </section>
  );
}
