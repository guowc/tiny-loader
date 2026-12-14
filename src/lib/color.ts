/** Parse #rgb/#rrggbb/rgb()/rgba() into [r,g,b,a]. Falls back to white. */
export function parseColor(c: string): [number, number, number, number] {
  c = c.trim();
  if (c.startsWith('#')) {
    let h = c.slice(1);
    if (h.length === 3 || h.length === 4) h = h.split('').map((x) => x + x).join('');
    const n = parseInt(h.slice(0, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return [p[0] ?? 255, p[1] ?? 255, p[2] ?? 255, p[3] ?? 1];
  }
  return [255, 255, 255, 1];
}
/** Same color with a new alpha, as rgba() string. */
export function alpha(c: string, a: number) {
  const [r, g, b, a0] = parseColor(c);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a * a0)).toFixed(3)})`;
}
/** Mix two colors, t in 0..1. */
export function mix(c1: string, c2: string, t: number, a = 1) {
  const p = parseColor(c1), q = parseColor(c2);
  const f = (i: number) => Math.round(p[i] + (q[i] - p[i]) * t);
  return `rgba(${f(0)},${f(1)},${f(2)},${a})`;
}
