import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { roads as s } from '../../i18n/roads';
import type { components } from '../../lib/api/schema';
export default function RouteMap({ road }: { road: components['schemas']['RoadDetail'] }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current) return;
    const view = L.map(el.current, { scrollWheelZoom: false, attributionControl: false, maxZoom: 16 });
    const bounds = L.latLngBounds([]);
    function point(lat: number, lng: number, label: string, service = false) {
      const text = document.createElement('span');
      text.textContent = label;
      bounds.extend([lat, lng]);
      L.circleMarker([lat, lng], {
        color: 'var(--color-page)',
        fillColor: service ? 'var(--color-success)' : 'var(--color-danger)',
        fillOpacity: 1,
        radius: service ? 6 : 9,
      })
        .bindTooltip(text, { permanent: !service })
        .addTo(view);
    }
    for (const [i, g] of road.segments.entries()) {
      if (!i) point(g.from.latitude, g.from.longitude, g.from.name);
      point(g.to.latitude, g.to.longitude, g.to.name);
      if (g.track.length) {
        const line = L.polyline(
          g.track.map(([lng, lat]) => [lat, lng] as [number, number]),
          { color: 'var(--color-danger)' },
        ).addTo(view);
        bounds.extend(line.getBounds());
      }
    }
    for (const p of road.services) point(p.latitude, p.longitude, p.name, true);
    if (bounds.isValid()) view.fitBounds(bounds, { padding: [40, 40] });
    return () => {
      view.remove();
    };
  }, [road]);
  return (
    <figure className="my-6">
      <div
        ref={el}
        className="offline-map relative z-0 h-80 rounded-md"
        role="region"
        aria-label={s.checkpoints}
      />
      <figcaption className="mt-2 text-muted">{s.only}</figcaption>
    </figure>
  );
}
