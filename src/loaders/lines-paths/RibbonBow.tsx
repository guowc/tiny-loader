import { createCanvasLoader, alpha, clamp, fract, easeInOutCubic, type LoaderMeta } from '../../lib';
import { catmull, drawBall, drawTube, makeTube, palette, resample, type Tube } from './_utils';

const N = 96;
const P = 3.4;

// One continuous strand (box units, centred): left tail → left loop → right loop → right tail.
const BOW = [
  [-0.3, 0.3], [-0.13, 0.12], [0, 0],
  [-0.14, -0.13], [-0.33, -0.17], [-0.4, -0.02], [-0.3, 0.1], [-0.13, 0.06], [0, 0],
  [0.13, -0.06], [0.3, -0.1], [0.4, 0.02], [0.33, 0.17], [0.14, 0.13], [0, 0],
  [0.13, 0.12], [0.3, 0.3],
];

// Pre-sample the bow once by arc length (unit box).
const bowX = new Float32Array(N), bowY = new Float32Array(N);
{
  const M = 400;
  const px = new Float32Array(M), py = new Float32Array(M);
  for (let i = 0; i < M; i++) [px[i], py[i]] = catmull(BOW, i / (M - 1));
  const tmp = makeTube(N);
  resample(px, py, M, tmp, N);
  bowX.set(tmp.xs);
  bowY.set(tmp.ys);
}

const overshoot = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(8 * x) * (1 - x));

/** A thick satin ribbon lies straight, then ties itself into a bow, holds it, and slips loose again. */
export const RibbonBow = createCanvasLoader<{ tb: Tube }>(
  {
    init: () => ({ tb: makeTube(N) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const pal = palette(color, accent);
      const u = fract(t / P);
      const cx = w / 2, cy = h * 0.47;
      const tb = s.tb;
      let tied = 0;
      for (let i = 0; i < N; i++) {
        const v = i / (N - 1);
        // the middle (loops) ties a beat before the tails
        const lag = Math.abs(v - 0.5) * 0.16;
        const m = u < 0.6 ? overshoot(clamp((u - 0.04 - lag) / 0.4)) : 1 - easeInOutCubic(clamp((u - 0.64 - (0.16 - lag)) / 0.3));
        if (i === N >> 1) tied = clamp(m);
        const breathe = 1 + 0.035 * Math.sin(Math.PI * clamp((u - 0.35) / 0.3));
        const lx = (-0.42 + 0.84 * v) * w, ly = w * 0.035 * Math.sin(v * Math.PI * 2 + u * 6.283);
        const bx = bowX[i] * w * breathe, by = bowY[i] * w * breathe;
        tb.xs[i] = cx + lx + (bx - lx) * m;
        tb.ys[i] = cy + ly + (by - ly) * m;
        tb.ws[i] = w * (0.078 + 0.012 * Math.cos(Math.PI * (2 * v - 1)));
      }
      tb.n = N;
      // bloom behind the knot as it cinches
      const gr = w * 0.3;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, gr);
      g.addColorStop(0, alpha(accent, 0.12 + 0.3 * tied));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(cx - gr, cy - gr, gr * 2, gr * 2);
      drawTube(ctx, tb, w, h, pal, { shadow: w * 0.09, shadowAlpha: 0.3, glow: 0.35, spec: 0.65 });
      // knot
      const kr = w * 0.055 * (0.3 + 0.7 * tied);
      if (tied > 0.02) drawBall(ctx, cx, cy, kr, pal, { sx: 1.15, sy: 0.95, glow: 0.4 * tied });
    },
  },
  'RibbonBow',
);

export const ribbonBowMeta: LoaderMeta = {
  id: 'ribbon-bow',
  name: 'Ribbon Bow',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A thick glossy ribbon ties itself into a bow, holds it, then slips loose again.',
  tags: ['ribbon', 'bow', 'tie', 'tube', 'gift'],
  component: RibbonBow,
};
