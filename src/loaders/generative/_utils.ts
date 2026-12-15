import { alpha } from '../../lib';

/** Soft radial glow disc (accent layer under crisp strokes). */
export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, a: number) {
  if (a <= 0.001 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(col, a));
  g.addColorStop(1, alpha(col, 0));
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
/** Deterministic hash of integers -> [0,1). */
export const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453;
  return s - Math.floor(s);
};
export const easeOutBack = (x: number, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
/** Trace a flat [x0,y0,x1,y1,...] point list as one path (no stroke/fill). */
export function tracePoly(ctx: CanvasRenderingContext2D, pts: ArrayLike<number>, n = pts.length / 2, close = false) {
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    if (i) ctx.lineTo(pts[i * 2], pts[i * 2 + 1]);
    else ctx.moveTo(pts[i * 2], pts[i * 2 + 1]);
  }
  if (close) ctx.closePath();
}
/**
 * Tapered trail along a flat point list (index 0 = tail, last = head): width and opacity grow toward the head,
 * colour runs from `tailCol` to `headCol`.
 */
export function taperTrail(
  ctx: CanvasRenderingContext2D,
  pts: ArrayLike<number>,
  n: number,
  w0: number,
  w1: number,
  mixer: (k: number) => string,
) {
  ctx.lineCap = 'round';
  for (let i = 0; i < n - 1; i++) {
    const k = (i + 1) / (n - 1);
    ctx.lineWidth = Math.max(0.6, w0 + (w1 - w0) * k);
    ctx.strokeStyle = mixer(k);
    ctx.beginPath();
    ctx.moveTo(pts[i * 2], pts[i * 2 + 1]);
    ctx.lineTo(pts[i * 2 + 2], pts[i * 2 + 3]);
    ctx.stroke();
  }
}
/** Complex helpers for similarity transforms. */
export type C = [number, number];
export const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const cpolar = (r: number, th: number): C => [r * Math.cos(th), r * Math.sin(th)];
