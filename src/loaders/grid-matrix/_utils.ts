import { alpha, mix } from '../../lib';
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

/* ---------- v3 material helpers (canvas) ---------- */
const WHITE = '#ffffff', BLACK = '#000000';

/** Soft contact shadow ellipse under an object. */
export function contactShadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, a: number) {
  if (a <= 0.004 || rx <= 0 || ry <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(0,0,0,${a.toFixed(3)})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export interface TileOpts {
  /** overall opacity 0..1 */
  a?: number;
  /** drop shadow strength 0..1 (0 = none) */
  shadow?: number;
  /** specular strength multiplier */
  gloss?: number;
}

/** A glossy rounded tile: gradient body (light top-left → deep bottom-right), specular top band, rim light, soft drop shadow. */
export function tile(ctx: CanvasRenderingContext2D, x: number, y: number, tw: number, th: number, r: number, base: string, o: TileOpts = {}) {
  const a = o.a ?? 1, sh = o.shadow ?? 0.6, gl = o.gloss ?? 1;
  if (a <= 0.004 || tw <= 0.2 || th <= 0.2) return;
  r = Math.max(0, Math.min(r, tw / 2, th / 2));
  const x0 = x - tw / 2, y0 = y - th / 2;
  ctx.save();
  ctx.globalAlpha *= a;
  if (sh > 0) {
    ctx.fillStyle = `rgba(0,0,0,${(0.28 * sh).toFixed(3)})`;
    ctx.beginPath();
    ctx.roundRect(x0 + tw * 0.04, y0 + th * 0.12, tw * 0.92, th * 0.96, r);
    ctx.fill();
  }
  const body = ctx.createLinearGradient(x0, y0, x0 + tw, y0 + th);
  body.addColorStop(0, mix(base, WHITE, 0.32));
  body.addColorStop(0.55, mix(base, BLACK, 0.04));
  body.addColorStop(1, mix(base, BLACK, 0.3));
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(x0, y0, tw, th, r);
  ctx.fill();
  // specular band on the top half
  const sp = ctx.createLinearGradient(0, y0, 0, y0 + th * 0.55);
  sp.addColorStop(0, `rgba(255,255,255,${(0.42 * gl).toFixed(3)})`);
  sp.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save();
  ctx.clip();
  ctx.fillStyle = sp;
  ctx.beginPath();
  ctx.ellipse(x, y0 + th * 0.02, tw * 0.62, th * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // rim light: bright top edge fading to a darker lower edge
  const lw = Math.max(0.6, Math.min(tw, th) * 0.06);
  const rim = ctx.createLinearGradient(0, y0, 0, y0 + th);
  rim.addColorStop(0, `rgba(255,255,255,${(0.55 * gl).toFixed(3)})`);
  rim.addColorStop(0.45, 'rgba(255,255,255,0)');
  rim.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.strokeStyle = rim;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.roundRect(x0 + lw / 2, y0 + lw / 2, tw - lw, th - lw, Math.max(0, r - lw / 2));
  ctx.stroke();
  ctx.restore();
}

/** A glossy sphere: radial body offset toward the top-left light, specular dot, optional contact shadow. */
export function sphere(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, base: string, a = 1, shadow = 0) {
  if (a <= 0.004 || r <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= a;
  if (shadow > 0) contactShadow(ctx, x, y + r * 0.95, r * 0.9, r * 0.32, 0.32 * shadow);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  g.addColorStop(0, mix(base, WHITE, 0.55));
  g.addColorStop(0.45, base);
  g.addColorStop(1, mix(base, BLACK, 0.38));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.33, y - r * 0.42, r * 0.3, r * 0.18, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Solid low-contrast well (inset) — for empty slots/tracks instead of hairlines. */
export function well(ctx: CanvasRenderingContext2D, x: number, y: number, tw: number, th: number, r: number, base: string, a = 0.14) {
  const x0 = x - tw / 2, y0 = y - th / 2;
  r = Math.max(0, Math.min(r, tw / 2, th / 2));
  ctx.fillStyle = alpha(base, a);
  ctx.beginPath();
  ctx.roundRect(x0, y0, tw, th, r);
  ctx.fill();
  const g = ctx.createLinearGradient(0, y0, 0, y0 + th);
  g.addColorStop(0, 'rgba(0,0,0,0.16)');
  g.addColorStop(0.4, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(255,255,255,${(a * 0.5).toFixed(3)})`);
  ctx.fillStyle = g;
  ctx.fill();
}
