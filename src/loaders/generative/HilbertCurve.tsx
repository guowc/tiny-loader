import { createCanvasLoader, alpha, mix, fract, clamp, easeInOutCubic, type LoaderMeta } from '../../lib';
import { dot, glow, tracePoly } from './_utils';

const ORDER = 8; // 8×8 grid, order-3 curve
const NPTS = ORDER * ORDER;
const P = 4.6;

/** Order-3 Hilbert curve vertices in grid units. */
const GRID: [number, number][] = Array.from({ length: NPTS }, (_, d) => {
  let x = 0, y = 0, t = d;
  for (let s = 1; s < ORDER; s *= 2) {
    const rx = 1 & (t / 2);
    const ry = 1 & (t ^ rx);
    if (ry === 0) {
      if (rx === 1) { x = s - 1 - x; y = s - 1 - y; }
      const tmp = x; x = y; y = tmp;
    }
    x += s * rx;
    y += s * ry;
    t = Math.floor(t / 4);
  }
  return [x, y];
});

/** An order-3 Hilbert curve draws itself on, then erases from the tail, the glowing head running back and forth. */
export const HilbertCurve = createCanvasLoader<{ pts: Float32Array; buf: Float32Array }>(
  {
    init: () => ({ pts: new Float32Array(NPTS * 2), buf: new Float32Array((NPTS + 2) * 2) }),
    draw: ({ ctx, t, w, color, accent }, s) => {
      const k = w / 100;
      const step = (76 / (ORDER - 1)) * k;
      const o = 12 * k;
      const cyc = Math.floor(t / P);
      const rev = cyc % 2 === 1;
      for (let i = 0; i < NPTS; i++) {
        const [gx, gy] = GRID[rev ? NPTS - 1 - i : i];
        s.pts[i * 2] = o + gx * step;
        s.pts[i * 2 + 1] = o + (ORDER - 1 - gy) * step;
      }
      const p = fract(t / P);
      const head = easeInOutCubic(clamp(p / 0.56)) * (NPTS - 1);
      const tail = easeInOutCubic(clamp((p - 0.44) / 0.56)) * (NPTS - 1);
      const at = (u: number): [number, number] => {
        const i = Math.min(NPTS - 2, Math.floor(u));
        const f = u - i;
        return [s.pts[i * 2] + (s.pts[i * 2 + 2] - s.pts[i * 2]) * f, s.pts[i * 2 + 1] + (s.pts[i * 2 + 3] - s.pts[i * 2 + 1]) * f];
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // faint track
      ctx.lineWidth = Math.max(1, w * 0.024);
      ctx.strokeStyle = alpha(color, 0.08);
      tracePoly(ctx, s.pts, NPTS);
      ctx.stroke();
      // drawn segment tail..head
      let n = 0;
      const push = (x: number, y: number) => { s.buf[n * 2] = x; s.buf[n * 2 + 1] = y; n++; };
      const [tx, ty] = at(tail);
      push(tx, ty);
      for (let i = Math.floor(tail) + 1; i <= head; i++) push(s.pts[i * 2], s.pts[i * 2 + 1]);
      const [hx, hy] = at(head);
      push(hx, hy);
      const len = head - tail;
      if (len > 0.02) {
        const grad = ctx.createLinearGradient(tx, ty, hx, hy);
        grad.addColorStop(0, alpha(color, 0.75));
        grad.addColorStop(1, mix(color, accent, 0.7));
        // glow layer
        ctx.lineWidth = w * 0.075;
        ctx.strokeStyle = alpha(accent, 0.12);
        tracePoly(ctx, s.buf, n);
        ctx.stroke();
        ctx.lineWidth = Math.max(1.2, w * 0.03);
        ctx.strokeStyle = color;
        tracePoly(ctx, s.buf, n);
        ctx.stroke();
      }
      const vis = clamp(len / 2) + (p < 0.5 ? 1 : 0);
      glow(ctx, hx, hy, w * 0.14, accent, 0.55 * clamp(vis));
      dot(ctx, hx, hy, w * 0.032, mix(accent, '#ffffff', 0.35));
    },
  },
  'HilbertCurve',
);

export const hilbertCurveMeta: LoaderMeta = {
  id: 'hilbert-curve',
  name: 'Hilbert Curve',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'An order-3 Hilbert curve draws on and erases behind a glowing head that runs back and forth.',
  tags: ['hilbert', 'space-filling', 'curve', 'fractal'],
  component: HilbertCurve,
};
