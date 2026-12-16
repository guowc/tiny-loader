import { createCanvasLoader, clamp, fract, type LoaderMeta } from '../../lib';
import { drawBall, drawTube, makeTube, palette, type Tube } from './_utils';

const N = 28;
const P = 2;

/** Damped spring 0 → 1 with overshoot. */
const spring = (x: number) => 1 - Math.exp(-6 * x) * Math.cos(10 * x);

/** Two glossy beads pull apart on a thick elastic cord that thins as it stretches, then snap back together with a squash. */
export const ElasticTether = createCanvasLoader<{ tb: Tube }>(
  {
    init: () => ({ tb: makeTube(N) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const pal = palette(color, accent);
      const u = fract(t / P);
      const cx = w / 2, cy = h * 0.48;
      const dMin = w * 0.1, dMax = w * 0.31;
      // stretch out (springy), hold under tension, snap in (accelerating), squash on contact
      let k: number, squash = 0;
      if (u < 0.45) k = spring(clamp(u / 0.45));
      else if (u < 0.6) k = 1;
      else if (u < 0.78) {
        const a = (u - 0.6) / 0.18;
        k = 1 - a * a * a;
      } else {
        k = 0;
        const a = (u - 0.78) / 0.22;
        squash = Math.exp(-a * 5) * Math.sin(a * Math.PI * 3.2);
      }
      const d = dMin + (dMax - dMin) * k;
      const tension = clamp(k);
      const r = w * 0.085;
      // whole thing tilts gently with the stretch
      const tilt = -0.18 * Math.sin(Math.PI * clamp(u / 0.78)) * (u < 0.78 ? 1 : 0);
      const ca = Math.cos(tilt), sa = Math.sin(tilt);
      const xL = cx - ca * d, yL = cy - sa * d, xR = cx + ca * d, yR = cy + sa * d;
      const tb = s.tb;
      const wMid = w * (0.085 - 0.055 * tension);
      const wEnd = w * 0.11;
      const sag = w * 0.05 * (1 - tension) * (u < 0.45 ? 1 : 0.2);
      for (let i = 0; i < N; i++) {
        const v = i / (N - 1);
        const b = Math.sin(Math.PI * v);
        tb.xs[i] = xL + (xR - xL) * v;
        tb.ys[i] = yL + (yR - yL) * v + sag * b;
        const e = Math.pow(Math.abs(2 * v - 1), 2.2);
        tb.ws[i] = wMid + (wEnd - wMid) * e;
      }
      tb.n = N;
      drawTube(ctx, tb, w, h, pal, { shadow: w * 0.16, shadowAlpha: 0.28, glow: 0.25 + 0.6 * tension, spec: 0.6 });
      const sx = 1 + 0.16 * squash, sy = 1 - 0.14 * squash;
      const shY = cy + w * 0.2;
      drawBall(ctx, xL - squash * w * 0.01, yL, r, pal, { glow: 0.3 + 0.5 * tension, shadowY: shY, shadowA: 0.3, sx: sy, sy: sx });
      drawBall(ctx, xR + squash * w * 0.01, yR, r, pal, { glow: 0.3 + 0.5 * tension, shadowY: shY, shadowA: 0.3, sx: sy, sy: sx });
    },
  },
  'ElasticTether',
);

export const elasticTetherMeta: LoaderMeta = {
  id: 'elastic-tether',
  name: 'Elastic Tether',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Two glossy beads stretch a thick elastic cord until it thins, then snap back together with a squash.',
  tags: ['elastic', 'stretch', 'snap', 'tube', 'beads'],
  component: ElasticTether,
};
