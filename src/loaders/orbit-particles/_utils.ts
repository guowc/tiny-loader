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
