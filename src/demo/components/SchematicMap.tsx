import { Link } from 'react-router';
import { d } from '../../i18n/demo.en';
import type { Destination } from '../fixtures/types';

// A neutral schematic: positions inside Nepal's bounding box on a plain grid. No outline, roads or tiles are
// drawn, so nothing can be mistaken for a navigable map (CLAUDE_MASTER_PROMPT §5). The list beside it is the
// keyboard and screen-reader alternative (DESIGN_SYSTEM §10).
const BOX = { west: 80, east: 88.3, south: 26.3, north: 30.5 };
const W = 830;
const H = 420;
const x = (lon: number) => ((lon - BOX.west) / (BOX.east - BOX.west)) * W;
const y = (lat: number) => ((BOX.north - lat) / (BOX.north - BOX.south)) * H;

export function SchematicMap({ destinations }: { destinations: Destination[] }) {
  return (
    <figure className="flex flex-col gap-3">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={d.map.label(destinations.length)}
        className="w-full rounded-md border border-line bg-surface-subtle"
      >
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`v${i}`} x1={(i * W) / 8} x2={(i * W) / 8} y1={0} y2={H} className="stroke-line" />
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <line key={`h${i}`} y1={(i * H) / 4} y2={(i * H) / 4} x1={0} x2={W} className="stroke-line" />
        ))}
        {destinations.map((dest) => (
          <g key={dest.slug} transform={`translate(${x(dest.position.lon)} ${y(dest.position.lat)})`}>
            <circle r={7} className="fill-crimson" />
            <text x={11} y={5} className="fill-ink text-[15px] font-semibold">
              {dest.name}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="text-sm text-muted">{d.map.note}</figcaption>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {destinations.map((dest) => (
          <li key={dest.slug}>
            <Link
              to={`/demo/destinations/${dest.slug}`}
              className="font-semibold text-crimson-deep underline underline-offset-4"
            >
              {dest.name}
            </Link>
          </li>
        ))}
      </ul>
    </figure>
  );
}
