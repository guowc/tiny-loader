import { alpha as alphaOf } from '../../lib';
/** Deterministic hash of integers -> [0,1). */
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
export const easeOutBack = (x: number, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);

/** Soft radial glow disc (two-layer finish). */
export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, a: number) {
  if (a <= 0.001 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alphaOf(col, a));
  g.addColorStop(1, alphaOf(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
/** Filled dot. */
export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  ctx.fill();
}
/** Damped spring response for x>=0 (0 at x=0, ->0 later), peak ~1. */
export const springPulse = (x: number, k = 6, f = 2.2) => (x <= 0 ? 0 : Math.exp(-k * x) * Math.sin(Math.PI * f * x) * 1.6);
