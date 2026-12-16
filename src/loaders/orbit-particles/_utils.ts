import { alpha, mix, TAU } from '../../lib';

export type Pos = (t: number) => [number, number];

/** Soft radial glow (accent layer). */
export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, a: number) {
  if (a <= 0.003 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(c, a));
  g.addColorStop(0.45, alpha(c, a * 0.35));
  g.addColorStop(1, alpha(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** Solid disc. */
export function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | CanvasGradient) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, TAU);
  ctx.fill();
}

/**
 * Tapered trail behind an analytic path: samples pos(t - span*k) for k in 0..1.
 * Width tapers from `width` at the head to ~0 at the tail; colour fades from head colour to transparent.
 */
export function trail(
  ctx: CanvasRenderingContext2D,
  pos: Pos,
  t: number,
  span: number,
  width: number,
  head: string,
  tail: string,
  n = 28,
  a = 1,
) {
  ctx.lineCap = 'butt';
  let [px, py] = pos(t - span);
  for (let i = 1; i <= n; i++) {
    const k = i / n; // 0 tail .. 1 head
    const [x, y] = pos(t - span * (1 - k));
    ctx.strokeStyle = mix(tail, head, k, a * Math.pow(k, 1.6));
    ctx.lineWidth = Math.max(0.6, width * Math.pow(k, 0.9));
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(x, y);
    ctx.stroke();
    px = x;
    py = y;
  }
}

/** Solve Kepler's equation M = E - e sin E (Newton). */
export function keplerE(M: number, e: number) {
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
}

/* ---------- v3 material helpers (质感) ---------- */

/** Glossy sphere: offset radial body gradient, rim light on the lit edge, bounce light, specular highlight. */
export function sphere(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  base: string,
  o: { spec?: number; rim?: number; light?: number; deep?: number; a?: number } = {},
) {
  if (r <= 0.3) return;
  const spec = o.spec ?? 0.65, rim = o.rim ?? 0.4, light = o.light ?? 0.7, deep = o.deep ?? 0.5, A = o.a ?? 1;
  const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x - r * 0.1, y - r * 0.1, r * 1.25);
  g.addColorStop(0, mix(base, '#ffffff', light, A));
  g.addColorStop(0.4, mix(base, '#ffffff', light * 0.25, A));
  g.addColorStop(0.78, mix(base, '#000000', deep * 0.35, A));
  g.addColorStop(1, mix(base, '#000000', deep, A));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  if (r < 2) return;
  // bounce light on the shadow side
  ctx.lineCap = 'round';
  ctx.strokeStyle = mix(base, '#ffffff', 0.45, 0.28 * A);
  ctx.lineWidth = r * 0.12;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.86, 0.15 * Math.PI, 0.65 * Math.PI);
  ctx.stroke();
  // rim light on the lit edge
  ctx.strokeStyle = alpha('#ffffff', rim * A);
  ctx.lineWidth = Math.max(0.6, r * 0.09);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.9, 1.05 * Math.PI, 1.55 * Math.PI);
  ctx.stroke();
  // specular
  const sx = x - r * 0.36, sy = y - r * 0.44;
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 0.34);
  sg.addColorStop(0, alpha('#ffffff', spec * A));
  sg.addColorStop(1, alpha('#ffffff', 0));
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.ellipse(sx, sy, r * 0.34, r * 0.22, -0.7, 0, TAU);
  ctx.fill();
}

/** Soft contact shadow (blurred ellipse). */
export function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, a = 0.3) {
  if (a <= 0.005 || rx <= 0 || ry <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(0,0,0,${a})`);
  g.addColorStop(0.55, `rgba(0,0,0,${a * 0.5})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Solid recessed ring track: thick low-contrast band, darker inner wall, lit outer lip. */
export function band(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, width: number, color: string, a = 0.14) {
  const g = ctx.createRadialGradient(cx, cy, Math.max(0, R - width / 2), cx, cy, R + width / 2);
  g.addColorStop(0, alpha(color, a * 0.45));
  g.addColorStop(0.55, alpha(color, a));
  g.addColorStop(0.9, alpha(color, a * 1.5));
  g.addColorStop(1, alpha(color, a * 0.6));
  ctx.strokeStyle = g;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.stroke();
}

/** Glossy rounded bar / pill with body gradient, top-left sheen and crisp rim. */
export function pill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bw: number,
  bh: number,
  base: string,
  o: { a?: number; sheen?: number; r?: number } = {},
) {
  if (bw <= 0.3 || bh <= 0.3) return;
  const A = o.a ?? 1, rr = Math.min(o.r ?? Math.min(bw, bh) / 2, bw / 2, bh / 2);
  const g = ctx.createLinearGradient(x, y, x + bw * 0.9, y + bh);
  g.addColorStop(0, mix(base, '#ffffff', 0.55, A));
  g.addColorStop(0.45, mix(base, '#ffffff', 0.08, A));
  g.addColorStop(1, mix(base, '#000000', 0.4, A));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, bw, bh, rr);
  ctx.fill();
  if (Math.min(bw, bh) < 2.5) return;
  // sheen strip on the lit side
  const s = o.sheen ?? 0.55;
  const vertical = bh >= bw;
  const sg = vertical ? ctx.createLinearGradient(x, 0, x + bw, 0) : ctx.createLinearGradient(0, y, 0, y + bh);
  sg.addColorStop(0, alpha('#ffffff', 0));
  sg.addColorStop(0.22, alpha('#ffffff', s * A));
  sg.addColorStop(0.45, alpha('#ffffff', 0));
  sg.addColorStop(1, alpha('#ffffff', 0));
  ctx.fillStyle = sg;
  const inset = Math.min(bw, bh) * 0.14;
  ctx.beginPath();
  ctx.roundRect(x + inset, y + inset, bw - inset * 2, bh - inset * 2, Math.max(0, rr - inset));
  ctx.fill();
  // rim
  ctx.strokeStyle = alpha('#ffffff', 0.18 * A);
  ctx.lineWidth = Math.max(0.5, Math.min(bw, bh) * 0.07);
  ctx.beginPath();
  ctx.roundRect(x + ctx.lineWidth / 2, y + ctx.lineWidth / 2, bw - ctx.lineWidth, bh - ctx.lineWidth, Math.max(0, rr - ctx.lineWidth / 2));
  ctx.stroke();
}
