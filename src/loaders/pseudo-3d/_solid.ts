import { alpha, clamp, lerp, smoothstep, TAU, type Vec3 } from '../../lib';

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
