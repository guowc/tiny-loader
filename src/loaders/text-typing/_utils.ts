import { alpha as _alpha } from '../../lib';
/** Deterministic hash of numbers -> [0,1). */
export const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453;
  return s - Math.floor(s);
};
/** Smooth bell bump centered at 0 with half-width w (cosine window). */
export const bump = (x: number, w = 1) => (Math.abs(x) >= w ? 0 : 0.5 + 0.5 * Math.cos((x / w) * Math.PI));

const cache = new WeakMap<Element, Map<string, Element[]>>();
/** Cached querySelectorAll for per-frame SVG updates (structure is static). */
export function qa<T extends Element = SVGElement>(root: Element, sel: string): T[] {
  let m = cache.get(root);
  if (!m) cache.set(root, (m = new Map()));
  let r = m.get(sel);
  if (!r || (r.length && !r[0].isConnected)) m.set(sel, (r = Array.from(root.querySelectorAll(sel))));
  return r as T[];
}
export const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Inter, Helvetica, Arial, sans-serif';
export const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace';

/* ---------- canvas helpers (v2 loaders) ---------- */
/** Soft radial glow. */
export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, a: number) {
  if (a <= 0.004 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, _alpha(c, a));
  g.addColorStop(1, _alpha(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
/** Path a pill (fully rounded rect). */
export function pillPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = h / 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(0.01, w), h, Math.max(0, Math.min(r, w / 2, h / 2)));
}
/** easeOutBack with adjustable overshoot; exact 0 at 0 and 1 at 1. */
export const backOut = (t: number, s = 1.70158) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const u = t - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};
