import { alpha } from '../../lib';
/** Smooth pulse: rises and falls within the first `width` of a 0..1 cycle, rests at 0 otherwise (loops seamlessly). */
export const bump = (q: number, width: number) => (q < width ? Math.sin((Math.PI * q) / width) ** 2 : 0);

/** Soft radial glow (canvas). */
export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, a: number) {
  if (a <= 0.004 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(c, a));
  g.addColorStop(1, alpha(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
/** easeOutBack with adjustable overshoot; exact 0 at 0 and 1 at 1. */
export const backOut = (t: number, s = 1.70158) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const u = t - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};
