import { Compass, Route } from 'lucide-react';
import { d } from '../../../i18n/demo.en';
import { DemoBadge } from '../../components/DemoBadge';
import { PrimaryLink, SecondaryLink } from '../../components/TextLink';

// Brand-led hero without a photograph: no licensed image is available yet, so the route line motif carries it
// (DESIGN_SYSTEM §2) instead of stock imagery.
export function HomeHero() {
  return (
    <section aria-labelledby="hero-title" className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
      <div className="flex flex-col gap-5">
        <DemoBadge />
        <p className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">{d.home.eyebrow}</p>
        <h1
          id="hero-title"
          className="font-display text-[clamp(2.75rem,7vw,5rem)] leading-[0.92] font-bold uppercase"
        >
          {d.home.title}
        </h1>
        <p className="max-w-[60ch] font-serif text-lg leading-relaxed">{d.home.intro}</p>
        <div className="flex flex-wrap gap-3">
          <PrimaryLink to="/demo/find-a-ride">
            <Compass aria-hidden="true" size={20} strokeWidth={1.75} />
            {d.home.findRide}
          </PrimaryLink>
          <SecondaryLink to="/demo/explore">
            <Route aria-hidden="true" size={20} strokeWidth={1.75} />
            {d.home.explore}
          </SecondaryLink>
        </div>
      </div>
      <HeroRoute />
    </section>
  );
}

function HeroRoute() {
  const nodes = [
    { x: 40, y: 250 },
    { x: 150, y: 190 },
    { x: 250, y: 215 },
    { x: 350, y: 120 },
    { x: 440, y: 60 },
  ];
  const path = nodes.map((n, i) => `${i ? 'L' : 'M'}${n.x} ${n.y}`).join(' ');
  return (
    <svg viewBox="0 0 480 300" aria-hidden="true" className="w-full rounded-md bg-night">
      {[60, 120, 180, 240].map((y) => (
        <line key={y} x1={0} x2={480} y1={y} y2={y} className="stroke-night-muted/20" />
      ))}
      <path d={path} fill="none" strokeWidth={4} className="stroke-crimson" strokeLinejoin="round" />
      {nodes.map((n) => (
        <circle key={n.x} cx={n.x} cy={n.y} r={9} strokeWidth={4} className="fill-night stroke-marigold" />
      ))}
    </svg>
  );
}
