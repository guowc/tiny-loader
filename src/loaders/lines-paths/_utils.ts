import { alpha, mix, TAU } from '../../lib';

/**
 * Glossy tube toolkit for the lines-paths category.
 * A "tube" is a sampled centre-line (xs, ys) with a per-point width. It is filled as a polygon ribbon
 * (never as overlapping stroked segments), so translucent layers never double up at the joints.
 * Layers: contact shadow → accent glow → deep body → lit core (offset to the light) → specular streak.
 */

export interface Tube {
  xs: Float32Array;
  ys: Float32Array;
  ws: Float32Array; // full width at each point
  n: number; // points in use
}

export const makeTube = (cap: number): Tube => ({ xs: new Float32Array(cap), ys: new Float32Array(cap), ws: new Float32Array(cap), n: 0 });

/**
 * Add the ribbon outline of points [a, b] to the current path.
 * `scale` shrinks the width, (ox, oy) shifts each point by that many local widths (toward the light).
 */
export function ribbonPath(ctx: CanvasRenderingContext2D, tb: Tube, a = 0, b = tb.n - 1, scale = 1, ox = 0, oy = 0, caps = true) {
  const { xs, ys, ws } = tb;
  if (b - a < 1) return;
  const ang = (i: number) => {
    const i0 = Math.max(a, i - 1), i1 = Math.min(b, i + 1);
    return Math.atan2(ys[i1] - ys[i0], xs[i1] - xs[i0]);
  };
  const P = (i: number, side: 1 | -1) => {
    const th = ang(i), r = (ws[i] * scale) / 2;
    return [xs[i] + ox * ws[i] - Math.sin(th) * r * side, ys[i] + oy * ws[i] + Math.cos(th) * r * side];
  };
  let p = P(a, 1);
  ctx.moveTo(p[0], p[1]);
  for (let i = a + 1; i <= b; i++) {
    p = P(i, 1);
    ctx.lineTo(p[0], p[1]);
  }
  const te = ang(b), re = (ws[b] * scale) / 2;
  if (caps) ctx.arc(xs[b] + ox * ws[b], ys[b] + oy * ws[b], Math.max(0.01, re), te + Math.PI / 2, te - Math.PI / 2, true);
  for (let i = b; i >= a; i--) {
    p = P(i, -1);
    ctx.lineTo(p[0], p[1]);
  }
  const ts = ang(a), rs = (ws[a] * scale) / 2;
  if (caps) ctx.arc(xs[a] + ox * ws[a], ys[a] + oy * ws[a], Math.max(0.01, rs), ts - Math.PI / 2, ts - (3 * Math.PI) / 2, true);
  ctx.closePath();
}

export interface Palette {
  light: string;
  mid: string;
  deep: string;
  accent: string;
  color: string;
}

/** Accent-based material palette (primary colour used only for the lit tint). */
export const palette = (color: string, accent: string): Palette => ({
  light: mix(accent, color, 0.55),
  mid: accent,
  deep: mix(accent, '#0a0614', 0.5),
  accent,
  color,
});

/** Diagonal body gradient across the box: light top-left → mid → deep bottom-right. */
export function bodyGradient(ctx: CanvasRenderingContext2D, w: number, h: number, pal: Palette, from = pal.light, to = pal.deep) {
  const g = ctx.createLinearGradient(w * 0.15, h * 0.1, w * 0.85, h * 0.9);
  g.addColorStop(0, from);
  g.addColorStop(0.5, pal.mid);
  g.addColorStop(1, to);
  return g;
}

export interface TubeOpts {
  /** contact-shadow drop in px (0 = none) */
  shadow?: number;
  shadowAlpha?: number;
  /** glow strength 0..1 (0 = none) */
  glow?: number;
  /** override fills */
  body?: string | CanvasGradient;
  core?: string | CanvasGradient;
  spec?: number;
  a?: number;
  b?: number;
}

/** Draw a glossy tube with the full material stack. */
export function drawTube(ctx: CanvasRenderingContext2D, tb: Tube, w: number, h: number, pal: Palette, o: TubeOpts = {}) {
  const a = o.a ?? 0, b = o.b ?? tb.n - 1;
  if (b - a < 1) return;
  if (o.shadow) {
    ctx.save();
    ctx.filter = `blur(${(w * 0.025).toFixed(1)}px)`;
    ctx.translate(0, o.shadow);
    ctx.fillStyle = `rgba(0,0,0,${o.shadowAlpha ?? 0.4})`;
    ctx.beginPath();
    ribbonPath(ctx, tb, a, b, 0.9);
    ctx.fill();
    ctx.restore();
  }
  if (o.glow) {
    ctx.save();
    ctx.filter = `blur(${(w * 0.04).toFixed(1)}px)`;
    ctx.fillStyle = alpha(pal.accent, 0.55 * o.glow);
    ctx.beginPath();
    ribbonPath(ctx, tb, a, b, 1.3);
    ctx.fill();
    ctx.restore();
  }
  // deep body (its exposed edge reads as the shadow side)
  ctx.fillStyle = o.body ?? pal.deep;
  ctx.beginPath();
  ribbonPath(ctx, tb, a, b, 1);
  ctx.fill();
  // lit core, shifted toward the light
  ctx.fillStyle = o.core ?? bodyGradient(ctx, w, h, pal);
  ctx.beginPath();
  ribbonPath(ctx, tb, a, b, 0.72, -0.07, -0.1);
  ctx.fill();
  tubeGloss(ctx, tb, a, b, o.spec ?? 0.6);
}

/** Specular streak + soft sheen along the lit side of a tube. */
export function tubeGloss(ctx: CanvasRenderingContext2D, tb: Tube, a: number, b: number, spec = 0.6) {
  ctx.fillStyle = `rgba(255,255,255,${(spec * 0.35).toFixed(3)})`;
  ctx.beginPath();
  ribbonPath(ctx, tb, a, b, 0.42, -0.1, -0.17);
  ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${spec.toFixed(3)})`;
  ctx.beginPath();
  ribbonPath(ctx, tb, a, b, 0.16, -0.12, -0.24);
  ctx.fill();
}

/** Glossy sphere: contact shadow (optional), glow, radial body, specular dot, rim. */
export function drawBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  pal: Palette,
  o: { glow?: number; shadowY?: number; shadowA?: number; sx?: number; sy?: number; light?: string; deep?: string } = {},
) {
  const sx = o.sx ?? 1, sy = o.sy ?? 1;
  if (o.shadowY !== undefined) {
    ctx.save();
    ctx.filter = `blur(${(r * 0.35).toFixed(1)}px)`;
    ctx.fillStyle = `rgba(0,0,0,${o.shadowA ?? 0.4})`;
    ctx.beginPath();
    ctx.ellipse(x, o.shadowY, r * 0.95 * sx, r * 0.28, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  if (o.glow) {
    const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.4);
    g.addColorStop(0, alpha(pal.accent, 0.5 * o.glow));
    g.addColorStop(1, alpha(pal.accent, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.4, 0, TAU);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r * 1.05);
  g.addColorStop(0, o.light ?? pal.light);
  g.addColorStop(0.55, pal.mid);
  g.addColorStop(1, o.deep ?? pal.deep);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  // rim light on the lit edge
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = Math.max(0.6, r * 0.09);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.93, Math.PI * 1.05, Math.PI * 1.6);
  ctx.stroke();
  // specular
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.42, r * 0.26, r * 0.17, -0.6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Resample a polyline (px, py) of m points into tb at `count` points evenly spaced by arc length. */
export function resample(px: ArrayLike<number>, py: ArrayLike<number>, m: number, tb: Tube, count: number) {
  // cumulative length
  const cum = new Float32Array(m);
  for (let i = 1; i < m; i++) cum[i] = cum[i - 1] + Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1]);
  const L = cum[m - 1];
  let j = 0;
  for (let k = 0; k < count; k++) {
    const s = (k / (count - 1)) * L;
    while (j < m - 2 && cum[j + 1] < s) j++;
    const seg = cum[j + 1] - cum[j] || 1;
    const f = Math.min(1, Math.max(0, (s - cum[j]) / seg));
    tb.xs[k] = px[j] + (px[j + 1] - px[j]) * f;
    tb.ys[k] = py[j] + (py[j + 1] - py[j]) * f;
  }
  tb.n = count;
  return L;
}

/** Catmull-Rom point on an open control polygon (array of [x,y]) at u∈[0,1]. */
export function catmull(c: number[][], u: number): [number, number] {
  const n = c.length - 1;
  const f = Math.min(n - 1e-6, Math.max(0, u * n));
  const i = Math.floor(f), t = f - i;
  const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(n, i + 2)];
  const t2 = t * t, t3 = t2 * t;
  const q = (k: number) =>
    0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
  return [q(0), q(1)];
}
