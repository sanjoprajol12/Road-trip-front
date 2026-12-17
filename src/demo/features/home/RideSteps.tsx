import { d } from '../../../i18n/demo.en';

export function RideSteps() {
  return (
    <section aria-labelledby="steps-title">
      <h2 id="steps-title" className="text-2xl font-semibold">
        {d.home.stepsTitle}
      </h2>
      <ol className="mt-6 grid gap-6 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
        {d.home.steps.map((step, i) => (
          <li key={step.title} className="flex flex-col gap-2">
            <span className="font-display text-4xl font-bold text-crimson tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="text-lg font-semibold">{step.title}</h3>
            <p className="text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
