import { alpha, clamp, lerp, mix, smoothstep, TAU, type Vec3 } from '../../lib';

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const centroid = (pts: Vec3[]): Vec3 => {
  const c: Vec3 = [0, 0, 0];
  for (const p of pts) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }
  return mul(c, 1 / pts.length);
};

/** Key light: up-left-front (screen y is down, negative z is toward the viewer). */
export const LIGHT = norm([-0.45, -0.8, -0.6]);

/** Rodrigues rotation of p around a unit axis through the origin. */
export function rotAxis(p: Vec3, k: Vec3, a: number): Vec3 {
  const c = Math.cos(a), s = Math.sin(a);
  const kxp = cross(k, p), kd = dot(k, p) * (1 - c);
  return [p[0] * c + kxp[0] * s + k[0] * kd, p[1] * c + kxp[1] * s + k[1] * kd, p[2] * c + kxp[2] * s + k[2] * kd];
}

/** Damped spring 0 -> 1 with overshoot, landing exactly on 1 at t = 1. */
export function spring(t: number, k = 5.5, w = 2.6) {
  t = clamp(t);
  const s = 1 - Math.exp(-k * t) * Math.cos(w * Math.PI * t);
  return lerp(s, 1, smoothstep(0.75, 1, t));
}

/** True when a face with outward normal n at centre c faces a camera sitting at z = -fov. */
export const facing = (n: Vec3, c: Vec3, fov: number) => dot(n, [c[0], c[1], c[2] + fov]) < 0;

/** Lambert term with a little ambient, for a unit normal. */
export const lambert = (n: Vec3, amb = 0.18) => amb + (1 - amb) * Math.max(0, dot(n, LIGHT));

export function polyPath(ctx: CanvasRenderingContext2D, pts: number[][]) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

/** Soft radial glow disc. */
export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a: number, sx = 1, sy = 1) {
  if (a <= 0.001 || r <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, alpha(color, a));
  g.addColorStop(1, alpha(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/* ---------- shaded-mesh renderer shared by the solid loaders ---------- */

export const DARK = '#0c0c13';
const HALF = norm([LIGHT[0], LIGHT[1], LIGHT[2] - 1]);

export type Face = {
  /** World-space corners (already rotated / placed). */
  p: Vec3[];
  /** Base colour of the outward side. */
  tint: string;
  /** Colour of the inner side for two-sided faces (defaults to tint). */
  back?: string;
  /** Draw from both sides (thin plates, petals). */
  two?: boolean;
  /** Object centre: orients the normal outward (ignores winding). */
  o?: Vec3;
  /** 0..1 self-illumination toward tint (accent glow faces). */
  emit?: number;
  /** Extra depth bias added to the sort key (positive = drawn earlier). */
  bias?: number;
};

type Prepared = { z: number; s: number[][]; fill: string; rim: number };

/**
 * Light, cull, depth-sort and paint a list of planar faces.
 * Camera sits at z = -fov looking +z; screen y points down.
 */
export function drawFaces(
  ctx: CanvasRenderingContext2D,
  faces: Face[],
  cx: number,
  cy: number,
  R: number,
  fov: number,
  opt: { edge?: string; lw?: number; spec?: number; amb?: number } = {},
) {
  const out: Prepared[] = [];
  for (const f of faces) {
    const c = centroid(f.p);
    let n = norm(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
    if (f.o && dot(n, sub(c, f.o)) < 0) n = mul(n, -1);
    let tint = f.tint;
    if (!facing(n, c, fov)) {
      if (!f.two) continue;
      n = mul(n, -1);
      tint = f.back ?? f.tint;
    }
    const lum = lambert(n, opt.amb ?? 0.22);
    const sp = Math.pow(Math.max(0, dot(n, HALF)), 18) * (opt.spec ?? 0.35);
    let fill = mix(DARK, tint, clamp(lum + (f.emit ?? 0) * 0.6));
    if (sp > 0.01) fill = mix(fill, '#ffffff', clamp(sp));
    const s = f.p.map((p) => {
      const k = fov / (fov + p[2]);
      return [cx + p[0] * R * k, cy + p[1] * R * k];
    });
    out.push({ z: c[2] + (f.bias ?? 0), s, fill, rim: clamp(0.25 + 0.75 * Math.max(0, -n[2])) });
  }
  out.sort((a, b) => b.z - a.z);
  ctx.lineJoin = 'round';
  const lw = opt.lw ?? 0;
  for (const q of out) {
    polyPath(ctx, q.s);
    ctx.fillStyle = q.fill;
    ctx.fill();
    ctx.strokeStyle = opt.edge ? alpha(opt.edge, 0.15 + 0.55 * q.rim) : q.fill;
    ctx.lineWidth = lw || 0.75;
    ctx.stroke();
  }
}

/** Box faces (8 corners from half-sizes), transformed by fn. */
export function box(hx: number, hy: number, hz: number, fn: (p: Vec3) => Vec3, tint: string, extra: Partial<Face> = {}): Face[] {
  const v: Vec3[] = [];
  for (let i = 0; i < 8; i++) v.push(fn([i & 1 ? hx : -hx, i & 2 ? hy : -hy, i & 4 ? hz : -hz]));
  const o = fn([0, 0, 0]);
  const quads = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]];
  return quads.map((q) => ({ p: q.map((i) => v[i]), tint, o, ...extra }));
}

/** A lit sphere: radial gradient with an off-centre highlight. */
export function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tint: string, light = 1) {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.04, x, y, r);
  g.addColorStop(0, mix(tint, '#ffffff', 0.55 * light));
  g.addColorStop(0.35, mix(DARK, tint, 0.55 + 0.45 * light));
  g.addColorStop(1, mix(DARK, tint, 0.22 * light + 0.08));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** Perspective projection to [sx, sy, scale]. */
export const proj = (p: Vec3, cx: number, cy: number, R: number, fov: number) => {
  const k = fov / (fov + p[2]);
  return [cx + p[0] * R * k, cy + p[1] * R * k, k] as const;
};
