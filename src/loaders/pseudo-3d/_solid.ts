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

type Prepared = { z: number; s: number[][]; fill: string; rim: number; fres: number; lit: number; sp: number; a: number };

/** Screen-space direction the key light comes from (top-left). */
const SL = (() => { const l = Math.hypot(LIGHT[0], LIGHT[1]); return [LIGHT[0] / l, LIGHT[1] / l]; })();

/**
 * Light, cull, depth-sort and paint a list of planar faces.
 * Camera sits at z = -fov looking +z; screen y points down.
 * Each face gets a light-direction body gradient, a specular lift and a fresnel rim stroke
 * (pass smooth: true for dense meshes, which skips the per-face gradient).
 */
export function drawFaces(
  ctx: CanvasRenderingContext2D,
  faces: Face[],
  cx: number,
  cy: number,
  R: number,
  fov: number,
  opt: { edge?: string; lw?: number; spec?: number; amb?: number; smooth?: boolean; alpha?: number; rimLight?: string } = {},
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
    const lit = Math.max(0, dot(n, LIGHT));
    const lum = lambert(n, opt.amb ?? 0.22);
    const sp = Math.pow(Math.max(0, dot(n, HALF)), 14) * (opt.spec ?? 0.45);
    let fill = mix(DARK, tint, clamp(lum + (f.emit ?? 0) * 0.6));
    if (sp > 0.01) fill = mix(fill, '#ffffff', clamp(sp));
    const s = f.p.map((p) => {
      const k = fov / (fov + p[2]);
      return [cx + p[0] * R * k, cy + p[1] * R * k];
    });
    const fres = clamp(1 - Math.abs(n[2]));
    out.push({ z: c[2] + (f.bias ?? 0), s, fill, rim: clamp(0.25 + 0.75 * Math.max(0, -n[2])), fres, lit, sp, a: opt.alpha ?? 1 });
  }
  out.sort((a, b) => b.z - a.z);
  ctx.lineJoin = 'round';
  const lw = opt.lw ?? 0;
  const rimC = opt.rimLight ?? '#ffffff';
  for (const q of out) {
    polyPath(ctx, q.s);
    if (opt.smooth) ctx.fillStyle = q.fill;
    else {
      // body gradient along the key light: lit tint -> base -> core shadow
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, mx = 0, my = 0;
      for (const p of q.s) {
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
        mx += p[0]; my += p[1];
      }
      mx /= q.s.length; my /= q.s.length;
      const ext = Math.max(0.5, Math.hypot(x1 - x0, y1 - y0) * 0.5);
      const g = ctx.createLinearGradient(mx + SL[0] * ext, my + SL[1] * ext, mx - SL[0] * ext, my - SL[1] * ext);
      g.addColorStop(0, mix(q.fill, '#ffffff', 0.16 + 0.22 * q.lit + 0.3 * q.sp, q.a));
      g.addColorStop(0.5, mix(q.fill, q.fill, 0, q.a));
      g.addColorStop(1, mix(q.fill, DARK, 0.3, q.a));
      ctx.fillStyle = g;
    }
    ctx.fill();
    // fresnel rim: grazing, lit edges catch a bright line; others keep a crisp darker seam
    const glint = clamp(q.fres * (0.35 + 0.65 * q.lit) + q.sp * 0.6);
    ctx.strokeStyle = opt.edge
      ? alpha(mix(opt.edge, rimC, 0.5 * glint), (0.15 + 0.55 * q.rim + 0.3 * glint) * q.a)
      : opt.smooth
        ? q.fill
        : mix(q.fill, rimC, 0.1 + 0.5 * glint, q.a);
    ctx.lineWidth = lw || 0.75;
    ctx.stroke();
  }
}

/** Soft two-layer contact shadow (wide penumbra + tight umbra) on a floor. */
export function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, a = 0.35) {
  if (rx <= 0 || ry <= 0 || a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  let g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * 1.35);
  g.addColorStop(0, alpha('#000000', a * 0.55));
  g.addColorStop(1, alpha('#000000', 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx * 1.35, 0, TAU); ctx.fill();
  g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * 0.7);
  g.addColorStop(0, alpha('#000000', a));
  g.addColorStop(1, alpha('#000000', 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx * 0.7, 0, TAU); ctx.fill();
  ctx.restore();
}

const offs = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
/**
 * Glossy floor reflection: runs `paint` mirrored about y = floorY into an offscreen layer,
 * fades it out with distance below the floor and composites it at strength `a`.
 */
export function reflect(ctx: CanvasRenderingContext2D, w: number, floorY: number, a: number, paint: (c: CanvasRenderingContext2D) => void, depth = 0.28) {
  if (a <= 0.001) return;
  const cv = ctx.canvas as HTMLCanvasElement;
  let oc = offs.get(cv);
  if (!oc) { oc = document.createElement('canvas'); offs.set(cv, oc); }
  if (oc.width !== cv.width || oc.height !== cv.height) { oc.width = cv.width; oc.height = cv.height; }
  const o = oc.getContext('2d');
  if (!o) return;
  const dpr = cv.width / w;
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalCompositeOperation = 'source-over';
  o.clearRect(0, 0, oc.width, oc.height);
  o.setTransform(dpr, 0, 0, -dpr, 0, 2 * floorY * dpr);
  o.save();
  paint(o);
  o.restore();
  o.setTransform(dpr, 0, 0, dpr, 0, 0);
  o.globalCompositeOperation = 'destination-in';
  const g = o.createLinearGradient(0, floorY, 0, floorY + w * depth);
  g.addColorStop(0, alpha('#000000', a));
  g.addColorStop(1, alpha('#000000', 0));
  o.fillStyle = g;
  o.fillRect(0, floorY, w, w * depth);
  o.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(oc, 0, 0);
  ctx.restore();
}

/** Box faces (8 corners from half-sizes), transformed by fn. */
export function box(hx: number, hy: number, hz: number, fn: (p: Vec3) => Vec3, tint: string, extra: Partial<Face> = {}): Face[] {
  const v: Vec3[] = [];
  for (let i = 0; i < 8; i++) v.push(fn([i & 1 ? hx : -hx, i & 2 ? hy : -hy, i & 4 ? hz : -hz]));
  const o = fn([0, 0, 0]);
  const quads = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]];
  return quads.map((q) => ({ p: q.map((i) => v[i]), tint, o, ...extra }));
}

/** A glossy lit sphere: offset radial body, core shadow, fresnel rim, bounce light and a specular hotspot. */
export function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tint: string, light = 1, bounce?: string) {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(x - r * 0.36, y - r * 0.4, r * 0.02, x - r * 0.08, y - r * 0.08, r * 1.08);
  g.addColorStop(0, mix(tint, '#ffffff', 0.5 * light));
  g.addColorStop(0.3, mix(DARK, tint, 0.6 + 0.4 * light));
  g.addColorStop(0.78, mix(DARK, tint, 0.3 * light + 0.12));
  g.addColorStop(1, mix(DARK, tint, 0.16 * light + 0.06));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  // fresnel rim + bounce light from the floor (lower-right)
  const rg = ctx.createRadialGradient(x - r * 0.12, y - r * 0.12, r * 0.7, x, y, r);
  rg.addColorStop(0, alpha(bounce ?? tint, 0));
  rg.addColorStop(1, alpha(bounce ?? mix(tint, '#ffffff', 0.4), 0.45 * light));
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  // specular hotspot
  const hx = x - r * 0.36, hy = y - r * 0.42, hr = r * 0.34;
  const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
  hg.addColorStop(0, alpha('#ffffff', 0.9 * light));
  hg.addColorStop(0.35, alpha('#ffffff', 0.35 * light));
  hg.addColorStop(1, alpha('#ffffff', 0));
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(hx, hy, hr, 0, TAU);
  ctx.fill();
}

/** Perspective projection to [sx, sy, scale]. */
export const proj = (p: Vec3, cx: number, cy: number, R: number, fov: number) => {
  const k = fov / (fov + p[2]);
  return [cx + p[0] * R * k, cy + p[1] * R * k, k] as const;
};
