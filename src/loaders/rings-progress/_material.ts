import { alpha, mix, TAU } from '../../lib';

/* Shared canvas "material" helpers (v3 质感 recipe): lit gradient bodies, specular, rim, contact shadow, glow. */

type Ctx = CanvasRenderingContext2D;
/** Light comes from the top-left. */
export const LX = -0.7071, LY = -0.7071;

export const tint = (c: string, k: number) => mix(c, '#ffffff', k);
export const shade = (c: string, k: number) => mix(c, '#000000', k);

/** Soft radial bloom. */
export function glow(ctx: Ctx, x: number, y: number, r: number, c: string, a: number) {
  if (a <= 0.001 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(c, a));
  g.addColorStop(0.4, alpha(c, a * 0.5));
  g.addColorStop(1, alpha(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** Soft elliptical contact shadow. */
export function contactShadow(ctx: Ctx, x: number, y: number, rx: number, ry: number, a = 0.3) {
  if (a <= 0.001 || rx <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, Math.max(0.05, ry / rx));
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(0,0,0,${a})`);
  g.addColorStop(0.55, `rgba(0,0,0,${a * 0.45})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Glossy sphere: offset radial body, rim light, specular. */
export function sphere(ctx: Ctx, x: number, y: number, r: number, c: string, spec = 0.6) {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r * 1.05);
  g.addColorStop(0, tint(c, 0.5));
  g.addColorStop(0.5, c);
  g.addColorStop(1, shade(c, 0.42));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  // rim: lit top-left edge, darker bottom-right edge
  const rg = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  rg.addColorStop(0, 'rgba(255,255,255,0.45)');
  rg.addColorStop(0.45, 'rgba(255,255,255,0)');
  rg.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.strokeStyle = rg;
  ctx.lineWidth = Math.max(0.5, r * 0.1);
  ctx.beginPath();
  ctx.arc(x, y, r - ctx.lineWidth / 2, 0, TAU);
  ctx.stroke();
  // specular
  ctx.save();
  ctx.translate(x - r * 0.34, y - r * 0.42);
  ctx.rotate(-0.6);
  ctx.scale(1, 0.62);
  const s = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.42);
  s.addColorStop(0, `rgba(255,255,255,${spec})`);
  s.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = s;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export interface GlossOpts {
  /** specular strength 0..1 */
  spec?: number;
  /** lit rim strength */
  rim?: number;
  /** how much darker the shadow side gets */
  depth?: number;
  /** how much lighter the lit side gets */
  lift?: number;
  /** rim stroke width (px) */
  rimW?: number;
}

/**
 * Fill a shape with a lit material. `build` must begin a path and add the shape (it may use save/translate/rotate/restore
 * internally; the path keeps its transformed geometry). Gradients are in world space so light stays top-left while
 * the shape rotates. (x,y,w,h) is the world bounding box used for gradients.
 */
export function glossy(ctx: Ctx, build: () => void, x: number, y: number, w: number, h: number, c: string, o: GlossOpts = {}) {
  const { spec = 0.5, rim = 0.5, depth = 0.38, lift = 0.38, rimW = Math.max(0.6, Math.min(w, h) * 0.035) } = o;
  build();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, tint(c, lift));
  g.addColorStop(0.5, c);
  g.addColorStop(1, shade(c, depth));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  build();
  ctx.clip();
  // specular sheen toward the light
  if (spec > 0) {
    const r = Math.max(w, h) * 0.6;
    ctx.save();
    ctx.translate(x + w * 0.28, y + h * 0.16);
    ctx.rotate(-0.5);
    ctx.scale(1, 0.55);
    const s = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    s.addColorStop(0, `rgba(255,255,255,${spec})`);
    s.addColorStop(0.5, `rgba(255,255,255,${spec * 0.25})`);
    s.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = s;
    ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.restore();
  }
  // rim light (inner stroke, clipped)
  if (rim > 0) {
    build();
    const rg = ctx.createLinearGradient(x, y, x + w, y + h);
    rg.addColorStop(0, `rgba(255,255,255,${rim})`);
    rg.addColorStop(0.5, 'rgba(255,255,255,0)');
    rg.addColorStop(1, `rgba(0,0,0,${rim * 0.5})`);
    ctx.strokeStyle = rg;
    ctx.lineWidth = rimW * 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

/** Solid groove track for a ring: low-contrast band with inner shading. */
export function groove(ctx: Ctx, cx: number, cy: number, R: number, lw: number, c: string, a = 0.13) {
  ctx.lineCap = 'butt';
  ctx.lineWidth = lw;
  ctx.strokeStyle = alpha(c, a);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.stroke();
  const g = ctx.createRadialGradient(cx, cy, Math.max(0, R - lw / 2), cx, cy, R + lw / 2);
  g.addColorStop(0, 'rgba(0,0,0,0.38)');
  g.addColorStop(0.4, 'rgba(0,0,0,0)');
  g.addColorStop(0.85, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(255,255,255,0.07)');
  ctx.strokeStyle = g;
  ctx.stroke();
}

export interface ArcOpts {
  tail: string;
  head: string;
  /** custom colour stops along the arc (0 = a0 end, 1 = a1 end); overrides tail/head for the body */
  stops?: [number, string][];
  /** head is at a0 instead of a1 (arc moving counter-clockwise) */
  reverse?: boolean;
  /** where a short arc's gradient is anchored: at the head (default) or the centre (symmetric stops) */
  anchor?: 'head' | 'center';
  /** glow alpha under the arc */
  glowA?: number;
  glowC?: string;
  /** specular strength along the tube */
  spec?: number;
  /** draw a shadow under the head cap so it reads as lifted over the tail */
  capShadow?: number;
  /** extra bloom at the head */
  headGlow?: number;
}

/**
 * Premium arc on a ring, from angle a0 to a1 (radians, canvas convention, a1 > a0), coloured tail -> head along its length,
 * with optional glow, tube specular and a shadowed head cap. Span is clamped below a full turn.
 */
export function ringArc(ctx: Ctx, cx: number, cy: number, R: number, lw: number, a0: number, a1: number, o: ArcOpts) {
  let span = a1 - a0;
  if (span <= 0.0005) return;
  span = Math.min(span, TAU * 0.9995);
  a1 = a0 + span;
  const f = span / TAU;
  const rev = !!o.reverse;
  // gradient along the arc; `ss` are stops in arc-fraction space
  // the conic seam is placed in the middle of the gap, away from the visible arc and its caps
  const gh = (TAU - span) / 2, h = gh / TAU;
  // short arcs spread their gradient over a longer virtual arc anchored at the head (or centre), so a bead stays one colour
  const vf = Math.max(f, (lw * 3) / R / TAU);
  const anchor = o.anchor ?? 'head';
  const v0 = anchor === 'center' ? h + f / 2 - vf / 2 : rev ? h : h + f - vf;
  const hold = Math.min(1, Math.max(v0 + vf, h + f + (1 - h - f) * 0.5));
  const conic = (ss: [number, string][]) => {
    const g = ctx.createConicGradient(a0 - gh, cx, cy);
    const last = ss[ss.length - 1][1], first = ss[0][1];
    g.addColorStop(0, first);
    for (const [u, c] of ss) g.addColorStop(Math.min(hold, Math.max(0, v0 + u * vf)), c);
    // after the head: hold its colour over the cap, then blend back to the tail colour by the seam
    g.addColorStop(hold, last);
    g.addColorStop(1, first);
    return g;
  };
  const th = (tail: string, head: string): [number, string][] => (rev ? [[0, head], [1, tail]] : [[0, tail], [1, head]]);
  const g = conic(o.stops ?? th(o.tail, o.head));
  ctx.lineCap = 'round';
  const ha = rev ? a0 : a1;
  const hx = cx + Math.cos(ha) * R, hy = cy + Math.sin(ha) * R;
  if (o.headGlow) glow(ctx, hx, hy, lw * 1.7, o.glowC ?? o.head, o.headGlow);
  if (o.glowA) {
    ctx.save();
    ctx.filter = `blur(${(lw * 0.45).toFixed(2)}px)`;
    ctx.globalAlpha = o.glowA;
    ctx.strokeStyle = o.glowC ? (o.stops ? o.glowC : conic(th(alpha(o.glowC, 0), o.glowC))) : g;
    ctx.lineWidth = lw * 1.1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0, a1);
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = g;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(cx, cy, R, a0, a1);
  ctx.stroke();
  const k = lw * 0.2;
  const trim = Math.min(span * 0.3, (lw * 0.25) / R);
  const fadeIn = (c: string) => (o.stops ? c : conic(th('rgba(0,0,0,0)', c)));
  // the tube shading only reads on arcs longer than a bead; fade it in so short arcs stay clean
  const tube = Math.min(1, Math.max(0, (span * R) / (lw * 1.6) - 0.4));
  // shadow side of the tube
  ctx.save();
  ctx.globalAlpha *= tube;
  ctx.filter = `blur(${(lw * 0.08).toFixed(2)}px)`;
  ctx.lineWidth = lw * 0.22;
  ctx.strokeStyle = fadeIn('rgba(0,0,0,0.22)');
  ctx.beginPath();
  ctx.arc(cx - LX * k, cy - LY * k, R, a0 + trim, a1 - trim);
  ctx.stroke();
  // specular along the lit side of the tube
  const spec = o.spec ?? 0.45;
  if (spec > 0 && tube > 0) {
    ctx.lineWidth = lw * 0.26;
    ctx.strokeStyle = fadeIn(`rgba(255,255,255,${spec})`);
    ctx.beginPath();
    ctx.arc(cx + LX * k, cy + LY * k, R, a0 + trim, a1 - trim);
    ctx.stroke();
  }
  ctx.restore();
  // lifted head cap
  if (o.capShadow) {
    const d = Math.min(span, (lw * 0.9) / R);
    const s0 = rev ? a0 : a1 - d, s1 = rev ? a0 + d : a1;
    const dir = rev ? -1 : 1;
    const tx = -Math.sin(ha) * dir, ty = Math.cos(ha) * dir;
    ctx.save();
    ctx.filter = `blur(${(lw * 0.25).toFixed(2)}px)`;
    ctx.strokeStyle = `rgba(0,0,0,${o.capShadow})`;
    ctx.lineWidth = lw * 0.95;
    ctx.beginPath();
    ctx.arc(cx + tx * lw * 0.18, cy + ty * lw * 0.18, R, s0, s1);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = g;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(cx, cy, R, s0, s1);
    ctx.stroke();
    if (spec > 0) {
      ctx.save();
      ctx.filter = `blur(${(lw * 0.08).toFixed(2)}px)`;
      ctx.lineWidth = lw * 0.26;
      ctx.strokeStyle = `rgba(255,255,255,${spec})`;
      ctx.beginPath();
      ctx.arc(cx + LX * k, cy + LY * k, R, rev ? s0 + trim : s0, rev ? s1 : s1 - trim);
      ctx.stroke();
      ctx.restore();
    }
  }
}

/** Angle (radians, canvas convention) of a position in turns where 0 = 12 o'clock, clockwise. */
export const turn = (u: number) => u * TAU - Math.PI / 2;
