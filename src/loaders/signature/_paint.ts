import { alpha, mix, TAU } from '../../lib';

/** Deep shade used for the shadow side of materials (never pure black, keeps colours rich). */
export const INK = '#0b0b12';

/** Superellipse ("squircle") outline points. n = 2 is an ellipse; 4–5 reads as an Apple-style rounded square. */
export function squircle(cx: number, cy: number, a: number, b: number, n = 4.5, k = 48): number[][] {
  const out: number[][] = [];
  const e = 2 / n;
  for (let i = 0; i < k; i++) {
    const t = (i / k) * TAU;
    const c = Math.cos(t), s = Math.sin(t);
    out.push([cx + a * Math.sign(c) * Math.pow(Math.abs(c), e), cy + b * Math.sign(s) * Math.pow(Math.abs(s), e)]);
  }
  return out;
}

/** The silhouette of a squircle extruded downward by h (its lower half pushed down, sides joined). */
export function extruded(cx: number, cy: number, a: number, b: number, h: number, n = 4.5, k = 48): number[][] {
  const out: number[][] = [];
  const e = 2 / n;
  for (let i = 0; i <= k; i++) {
    const t = (i / k) * Math.PI; // lower half: 0..π (screen y down)
    const c = Math.cos(t), s = Math.sin(t);
    out.push([cx + a * Math.sign(c) * Math.pow(Math.abs(c), e), cy + h + b * Math.pow(Math.abs(s), e)]);
  }
  for (let i = 0; i <= k; i++) {
    const t = Math.PI + (i / k) * Math.PI;
    const c = Math.cos(t), s = Math.sin(t);
    out.push([cx + a * Math.sign(c) * Math.pow(Math.abs(c), e), cy - b * Math.pow(Math.abs(s), e)]);
  }
  return out;
}

export function poly(ctx: CanvasRenderingContext2D, pts: number[][]) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

/** Rounded-rect / pill path. */
export function pill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = Math.min(w, h) / 2) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Soft elliptical glow / shadow blob. */
export function blob(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, c: string, a: number) {
  if (a <= 0.001 || rx <= 0 || ry <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, alpha(c, a));
  g.addColorStop(0.5, alpha(c, a * 0.45));
  g.addColorStop(1, alpha(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Glossy sphere: offset radial body, fresnel rim, coloured bounce and a specular hotspot. */
export function orb(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tint: string, bounce = tint, light = 1) {
  if (r <= 0) return;
  let g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.02, x - r * 0.05, y - r * 0.05, r * 1.05);
  g.addColorStop(0, mix(tint, '#ffffff', 0.55 * light));
  g.addColorStop(0.32, tint);
  g.addColorStop(0.8, mix(tint, INK, 0.55));
  g.addColorStop(1, mix(tint, INK, 0.7));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  g = ctx.createRadialGradient(x - r * 0.15, y - r * 0.2, r * 0.68, x, y, r);
  g.addColorStop(0, alpha(bounce, 0));
  g.addColorStop(1, alpha(mix(bounce, '#ffffff', 0.25), 0.55));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  const hx = x - r * 0.36, hy = y - r * 0.42, hr = r * 0.36;
  g = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
  g.addColorStop(0, alpha('#ffffff', 0.92 * light));
  g.addColorStop(0.4, alpha('#ffffff', 0.3 * light));
  g.addColorStop(1, alpha('#ffffff', 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.fill();
}
