// HomeLedger charts: hand-drawn SVG, no library. Every chart is built from
// the same numbers the tables show, so the picture and the figures agree.

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Donut chart of spending by category. `slices` is [{label, value, color}]. */
export function donut(slices, size = 220) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const stroke = 34;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const rings = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const frac = total > 0 ? s.value / total : 0;
      const dash = frac * circ;
      const ring = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" />`;
      offset += dash;
      return ring;
    })
    .join('\n    ');
  const pct = total > 0 ? slices[0] : null;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Donut chart of spending by category">
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eef3f0" stroke-width="${stroke}" />
  ${rings}
  <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" fill="#5c6b64">Spent so far</text>
  <text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="21" font-weight="800" fill="#1d2b26">$${Math.round(total).toLocaleString('en-US')}</text>
</svg>`;
}

/** Horizontal bar chart. `rows` is [{label, value, max, color}]. */
export function hbars(rows, width = 520) {
  const max = Math.max(1, ...rows.map((r) => r.max || r.value));
  const labelW = 150;
  const barW = width - labelW - 90;
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const body = rows
    .map((r, i) => {
      const y = 8 + i * rowH;
      const w = Math.max(2, (r.value / max) * barW);
      return `<text x="0" y="${y + 15}" font-size="13" fill="#1d2b26">${esc(r.label)}</text>
    <rect x="${labelW}" y="${y + 3}" width="${w.toFixed(1)}" height="16" rx="4" fill="${r.color}" />
    <text x="${labelW + barW + 10}" y="${y + 15}" font-size="13" font-weight="700" fill="#1d2b26">$${Math.round(r.value).toLocaleString('en-US')}</text>`;
    })
    .join('\n    ');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Bar chart of amounts">
  ${body}
</svg>`;
}

/** Simple monthly trend line chart. `points` is [{label, value}] in order. */
export function trend(points, width = 560, height = 200) {
  const max = Math.max(1, ...points.map((p) => p.value)) * 1.1;
  const padL = 8;
  const padB = 26;
  const padT = 14;
  const stepX = points.length > 1 ? (width - padL * 2) / (points.length - 1) : 0;
  const xy = points.map((p, i) => ({
    x: padL + i * stepX,
    y: padT + (1 - p.value / max) * (height - padT - padB),
    label: p.label,
    value: p.value,
  }));
  const line = xy.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const dots = xy
    .map(
      (p) =>
        `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#0e7a5f" stroke="#fff" stroke-width="1.5" />
    <text x="${p.x.toFixed(1)}" y="${height - 6}" text-anchor="middle" font-size="12" fill="#5c6b64">${esc(p.label)}</text>
    <text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2b26">$${Math.round(p.value).toLocaleString('en-US')}</text>`,
    )
    .join('\n    ');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Line chart of monthly spending">
  <path d="${line}" fill="none" stroke="#0e7a5f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
  ${dots}
</svg>`;
}
