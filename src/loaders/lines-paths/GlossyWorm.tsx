import { createCanvasLoader, alpha, TAU, type LoaderMeta } from '../../lib';
import { drawTube, makeTube, palette, type Tube } from './_utils';

const N = 44;
const P = 1.5;

/** A fat glossy worm wiggles in place: a travelling wave runs head-to-tail while its body inches long and short. */
export const GlossyWorm = createCanvasLoader<{ tb: Tube }>(
  {
    init: () => ({ tb: makeTube(N) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const pal = palette(color, accent);
      const ph = (t / P) * TAU;
      const cx = w / 2, cy = h * 0.47;
      // inching: the body gathers (shorter, taller wave) then reaches (longer, flatter)
      const inch = Math.sin(ph);
      const span = w * (0.56 + 0.06 * inch);
      const amp = w * (0.095 - 0.03 * inch);
      const tb = s.tb;
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1);
        const env = 0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.08));
        tb.xs[i] = cx - span / 2 + u * span;
        tb.ys[i] = cy + amp * env * Math.sin(u * TAU * 1.05 - ph * 1.0);
        // plump middle, rounded head (right) a touch fuller than the tail
        tb.ws[i] = w * (0.105 + 0.03 * Math.sin(Math.PI * u) + 0.012 * u);
      }
      tb.n = N;
      // head bloom
      const hx = tb.xs[N - 1], hy = tb.ys[N - 1];
      const gr = w * 0.2;
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, gr);
      g.addColorStop(0, alpha(accent, 0.35 + 0.15 * Math.sin(ph * 2)));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(hx - gr, hy - gr, gr * 2, gr * 2);
      drawTube(ctx, tb, w, h, pal, { shadow: w * 0.12, shadowAlpha: 0.32, glow: 0.45, spec: 0.7 });
    },
  },
  'GlossyWorm',
);

export const glossyWormMeta: LoaderMeta = {
  id: 'glossy-worm',
  name: 'Glossy Worm',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A fat glossy worm wiggles in place, inching long and short as a wave runs down its body.',
  tags: ['worm', 'squiggle', 'tube', 'glossy', 'wiggle'],
  component: GlossyWorm,
};
