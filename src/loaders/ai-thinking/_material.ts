/* v3 material helpers (质感): gradient bodies, specular, rim light, contact shadow, solid grooves. Canvas only. */
import { mix } from '../../lib';

const TAU = Math.PI * 2;
export const tint = (c: string, k = 0.35, a = 1) => mix(c, '#ffffff', k, a);
export const shade = (c: string, k = 0.35, a = 1) => mix(c, '#000000', k, a);

/** Glossy sphere: offset radial body, rim light on the lit edge, soft specular highlight. */
export function sphere(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  c: string,
  o: { a?: number; spec?: number; light?: number; dark?: number } = {},
) {
  if (r <= 0.2) return;
  const a = o.a ?? 1, spec = o.spec ?? 0.6;
  const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.04, x, y, r * 1.02);
  g.addColorStop(0, tint(c, o.light ?? 0.55, a));
  g.addColorStop(0.45, mix(c, c, 0, a));
  g.addColorStop(1, shade(c, o.dark ?? 0.5, a));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  // rim light: bright inner arc on the lit (top-left) edge
  if (r > 2) {
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(0.6, r * 0.09);
    ctx.strokeStyle = `rgba(255,255,255,${(0.32 * a).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.9, Math.PI * 1.05, Math.PI * 1.6);
    ctx.stroke();
  }
  // specular
  const sx = x - r * 0.34, sy = y - r * 0.42, sr = r * 0.42;
  const s = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
  s.addColorStop(0, `rgba(255,255,255,${(spec * a).toFixed(3)})`);
  s.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = s;
  ctx.beginPath();
  ctx.ellipse(sx, sy, sr, sr * 0.72, -0.6, 0, TAU);
  ctx.fill();
}

/** Soft elliptical contact shadow under a resting / bouncing object. */
export function contact(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, a = 0.3) {
  if (a <= 0.004 || rx <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(0,0,0,${a.toFixed(3)})`);
  g.addColorStop(0.55, `rgba(0,0,0,${(a * 0.45).toFixed(3)})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}

type Radii = number | number[];
const rrect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: Radii) => {
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(0.01, w), Math.max(0.01, h), r);
};

/** Glossy rounded slab: diagonal body gradient, top sheen, crisp rim (light top edge, dark bottom edge). */
export function slab(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: Radii,
  c: string,
  o: { a?: number; spec?: number; light?: number; dark?: number; rim?: number } = {},
) {
  if (w <= 0.2 || h <= 0.2) return;
  const a = o.a ?? 1, spec = o.spec ?? 0.35;
  const g = ctx.createLinearGradient(x, y, x + Math.min(w * 0.35, h * 0.5), y + h);
  g.addColorStop(0, tint(c, o.light ?? 0.3, a));
  g.addColorStop(0.55, mix(c, c, 0, a));
  g.addColorStop(1, shade(c, o.dark ?? 0.35, a));
  ctx.fillStyle = g;
  rrect(ctx, x, y, w, h, r);
  ctx.fill();
  // top sheen
  if (spec > 0) {
    const s = ctx.createLinearGradient(0, y, 0, y + h * 0.55);
    s.addColorStop(0, `rgba(255,255,255,${(spec * a).toFixed(3)})`);
    s.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = s;
    rrect(ctx, x, y, w, h * 0.55, r);
    ctx.fill();
  }
  // rim
  const lw = Math.max(0.6, Math.min(w, h) * 0.06) * (o.rim ?? 1);
  if (lw > 0) {
    const e = ctx.createLinearGradient(0, y, 0, y + h);
    e.addColorStop(0, `rgba(255,255,255,${(0.45 * a).toFixed(3)})`);
    e.addColorStop(0.45, 'rgba(255,255,255,0)');
    e.addColorStop(0.7, 'rgba(0,0,0,0)');
    e.addColorStop(1, `rgba(0,0,0,${(0.28 * a).toFixed(3)})`);
    ctx.strokeStyle = e;
    ctx.lineWidth = lw;
    const i = lw / 2;
    const rr = typeof r === 'number' ? Math.max(0, r - i) : r.map((v) => Math.max(0, v - i));
    rrect(ctx, x + i, y + i, w - 2 * i, h - 2 * i, rr);
    ctx.stroke();
  }
}

/** Solid recessed groove (track): low-contrast band with an inner top shadow and a faint bottom lip. */
export function groove(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: Radii, c: string, a = 0.13) {
  ctx.fillStyle = mix(c, c, 0, a);
  rrect(ctx, x, y, w, h, r);
  ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(0,0,0,0.32)');
  g.addColorStop(0.45, 'rgba(0,0,0,0)');
  g.addColorStop(0.85, 'rgba(255,255,255,0)');
  g.addColorStop(1, `rgba(255,255,255,${(a * 0.6).toFixed(3)})`);
  ctx.fillStyle = g;
  rrect(ctx, x, y, w, h, r);
  ctx.fill();
}

/** Solid ring groove of thickness th at radius R. */
export function ringGroove(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, th: number, c: string, a = 0.13) {
  ctx.lineWidth = th;
  ctx.strokeStyle = mix(c, c, 0, a);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.stroke();
  const g = ctx.createLinearGradient(cx, cy - R - th, cx, cy + R + th);
  g.addColorStop(0, 'rgba(0,0,0,0.28)');
  g.addColorStop(0.5, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(255,255,255,${(a * 0.5).toFixed(3)})`);
  ctx.strokeStyle = g;
  ctx.lineWidth = th * 0.5;
  ctx.beginPath();
  ctx.arc(cx, cy, R - th * 0.2, 0, TAU);
  ctx.stroke();
}
