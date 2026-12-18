/* global document, indexedDB, crypto, TextDecoder, TextEncoder, Option, confirm, window, setTimeout, clearTimeout */
const message = document.querySelector('#message'),
  select = document.querySelector('select'),
  input = document.querySelector('input'),
  article = document.querySelector('article');
let packs = [],
  timer;
const open = indexedDB.open('mrn-private-packs', 1);
open.onupgradeneeded = () => open.result.createObjectStore('packs', { keyPath: 'id' });
open.onerror = () => {
  message.textContent = 'Could not open local storage.';
};
function list() {
  const request = open.result.transaction('packs').objectStore('packs').getAll();
  request.onsuccess = () => {
    packs = request.result.sort((a, b) => b.synced - a.synced);
    select.replaceChildren(
      ...packs.map((p, i) => new Option(new Date(p.synced).toLocaleString(), String(i))),
    );
    message.textContent = packs.length ? '' : 'No ride packs saved on this device.';
  };
}
open.onsuccess = list;
let generation = 0;
function lock() {
  generation++;
  clearTimeout(timer);
  article.hidden = true;
  article.replaceChildren();
  input.value = '';
}
select.onchange = lock;
document.querySelector('#lock').onclick = lock;
window.addEventListener('pagehide', lock);
document.querySelector('#remove').onclick = () => {
  const pack = packs[select.value];
  if (!pack || !confirm('Remove this encrypted copy from the device?')) return;
  lock();
  const tx = open.result.transaction('packs', 'readwrite');
  tx.objectStore('packs').delete(pack.id);
  tx.oncomplete = list;
};
function drawMap(map, fuel) {
  line('h3', map.name + ' · Route revision ' + map.version);
  line(
    'p',
    'North up. Blue lines show recorded tracks only. Numbered circles mark checkpoints. Red squares mark listed services. No live navigation.',
  );
  const svg = (tag, attrs) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    return node;
  };
  const chart = svg('svg', {
    viewBox: '0 0 600 390',
    width: '100%',
    role: 'img',
    'aria-label': map.name + ' recorded tracks and checkpoints',
  });
  const project = (lon, lat) => [lon * Math.cos((map.points[0].latitude * Math.PI) / 180), -lat];
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  function bounds(lon, lat) {
    const [x, y] = project(lon, lat);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  for (const p of [...map.points, ...map.services]) bounds(p.longitude, p.latitude);
  for (const leg of map.tracks) for (const [lon, lat] of leg.track) bounds(lon, lat);
  const scale = Math.min(530 / Math.max(right - left, 0.001), 320 / Math.max(bottom - top, 0.001));
  function xy(lon, lat) {
    const [x, y] = project(lon, lat);
    return [300 + (x - (left + right) / 2) * scale, 195 + (y - (top + bottom) / 2) * scale];
  }
  for (const leg of map.tracks) {
    if (leg.track.length < 2) {
      line('strong', 'No recorded track · ' + leg.from + ' → ' + leg.to);
      continue;
    }
    chart.append(
      svg('polyline', {
        points: leg.track.map((p) => xy(...p).join(',')).join(' '),
        fill: 'none',
        stroke: '#145887',
        'stroke-width': 5,
      }),
    );
  }
  map.points.forEach((p, i) => {
    const [x, y] = xy(p.longitude, p.latitude);
    chart.append(svg('circle', { cx: x, cy: y, r: 15, fill: '#172433' }));
    const label = svg('text', { x, y: y + 7, 'text-anchor': 'middle', fill: 'white', 'font-size': 20 });
    label.textContent = String(i + 1);
    chart.append(label);
  });
  for (const p of map.services) {
    const [x, y] = xy(p.longitude, p.latitude);
    const overlaps = map.points.some((point) => {
      const [cx, cy] = xy(point.longitude, point.latitude);
      return Math.hypot(x - cx, y - cy) < 19;
    });
    chart.append(
      svg('rect', {
        x: x - 6,
        y: y - 6 - (overlaps ? 23 : 0),
        width: 12,
        height: 12,
        fill: '#ba193b',
        stroke: 'white',
      }),
    );
  }
  article.append(chart);
  if (map.gaps?.length) {
    line('h4', 'Fuel gaps at download');
    line(
      'p',
      'Only listings confirmed within 365 days divide the route. Distances exclude detours. Verify availability before riding.',
    );
    for (const gap of map.gaps) {
      line(
        'p',
        gap.from +
          ' → ' +
          gap.to +
          ' · ' +
          gap.km +
          ' km · ' +
          (gap.listed ? 'Fuel listed at destination' : 'No recent fuel listing at destination'),
      );
      if (fuel && gap.km > fuel.litres * fuel.efficiency)
        line('strong', 'This stretch exceeds your estimated range.');
    }
  }
  map.points.forEach((p, i) => {
    line('h4', i + 1 + '. ' + p.name + ' · ' + p.latitude + '° N, ' + p.longitude + '° E');
    const services = map.services.filter((s) => s.destinationId === p.id);
    if (!services.length) line('p', 'No services listed for this checkpoint.');
    for (const s of services) {
      line(
        'p',
        s.name +
          ' · ' +
          s.kind +
          ' · ' +
          s.latitude +
          '° N, ' +
          s.longitude +
          '° E\nSource · ' +
          s.source +
          ' · Last confirmed ' +
          s.confirmed,
      );
      if (Date.now() - Date.parse(s.confirmed) > 365 * 86400000)
        line('strong', 'Over a year old. Verify availability before riding.');
    }
  });
}
function line(type, value) {
  const el = document.createElement(type);
  el.textContent = value;
  article.append(el);
}
document.querySelector('form').onsubmit = async (e) => {
  e.preventDefault();
  const pack = packs[select.value];
  if (!pack) return;
  const pass = input.value;
  lock();
  const attempt = generation;
  try {
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, [
      'deriveKey',
    ]);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: pack.salt, iterations: 600000, hash: 'SHA-256' },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt'],
    );
    const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: pack.iv }, key, pack.sealed);
    const v = JSON.parse(new TextDecoder().decode(data));
    if (attempt !== generation || v.format !== 1 || packs[select.value] !== pack) return;
    message.textContent = '';
    line('h2', v.name);
    line('p', v.start + ' – ' + v.end + ' · ' + v.plan.motorcycle);
    line('p', 'Last saved ' + new Date(v.synced).toLocaleString());
    if (Date.now() - v.synced > 86400000)
      line('strong', 'This snapshot is more than a day old. Refresh it before relying on it.');
    line('h3', 'Itinerary');
    for (const stop of v.plan.stops) {
      line('p', stop.date + ' · ' + stop.name + (stop.overnight ? ' · Overnight' : ''));
      if (stop.kind === 'route' || stop.kind === 'segment' || stop.kind === 'destination') {
        const road = v.routes?.find((x) => x.reference === stop.reference);
        if (!road) line('strong', 'Route unavailable. Verify online before riding.');
        else {
          line('strong', road.name);
          if (road.checkpoint) line('p', 'Checkpoint · ' + road.checkpoint);
          for (const l of road.legs)
            line(
              'p',
              l.from +
                ' → ' +
                l.to +
                ' · ' +
                l.km +
                ' km · ' +
                (l.minutes === null ? 'Time unknown' : 'Estimated ' + l.minutes + ' min') +
                ' · ' +
                (l.surface ?? 'Surface unknown'),
            );
        }
      }
    }
    for (const map of v.maps ?? []) drawMap(map, v.plan.fuel);
    line('h3', 'Preparation');
    for (const c of v.plan.checklist) line('p', (c.done ? '✓ ' : '□ ') + c.name);
    line('h3', 'Budget · NPR ' + v.plan.budget);
    if (v.estimate) {
      const f = v.plan.fuel;
      line('p', f.km + ' km · ' + f.efficiency + ' km/L · NPR ' + f.price + '/L · ' + f.litres + ' L usable');
      line(
        'p',
        'Estimated fuel · ' +
          v.estimate.needed +
          ' L · NPR ' +
          v.estimate.cost +
          ' · Estimated range ' +
          v.estimate.range +
          ' km',
      );
      if (v.estimate.refuel) line('strong', 'Plan a fuel stop. Verify availability before leaving.');
    }
    if (v.costs) {
      for (const g of v.costs.groups) line('p', g.label + ' · Planned ' + g.planned + ' · Spent ' + g.spent);
      line(
        'p',
        'Total planned ' +
          v.costs.planned +
          ' · Spent ' +
          v.costs.spent +
          ' · Remaining after spending ' +
          v.costs.remaining,
      );
    }
    for (const c of v.plan.costs) line('p', c.name + ' · planned ' + c.planned + ' · spent ' + c.spent);
    line('p', v.plan.notes);
    article.hidden = false;
    timer = setTimeout(lock, 300000);
  } catch {
    if (attempt !== generation) return;
    lock();
    message.textContent = 'Check your passphrase or save a new copy.';
  }
};
