import { ApiStatus } from '../../features/system/ApiStatus';

// Foundation page (Phase 3). Replaced by the CMS-driven homepage in stage S12.
export function Component() {
  return (
    <main id="main" className="mx-auto max-w-[78rem] px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">My Ride Nepal</p>
      <h1 className="mt-2 font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95] font-bold uppercase">
        Plan better. Ride prepared.
      </h1>
      <p className="mt-6 max-w-[68ch] font-serif text-lg leading-relaxed">
        Motorcycle travel planning and dated rider knowledge for Nepal. This website is under construction.
      </p>
      <section aria-labelledby="status-heading" className="mt-12">
        <h2 id="status-heading" className="mb-3 text-xs font-semibold tracking-[0.06em] text-muted uppercase">
          Service status
        </h2>
        <ApiStatus />
      </section>
    </main>
  );
}
