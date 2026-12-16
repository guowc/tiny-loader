import { createCanvasLoader, alpha, clamp, TAU, type LoaderMeta } from '../../lib';
import { drawBall, drawTube, makeTube, palette, type Tube } from './_utils';

const N = 90;
const TAIL = 1.6; // seconds of ink visible

/** A glossy pen tip circles over scrolling paper, laying a fat tapered tube of cursive loops. */
export const CursiveLoops = createCanvasLoader<{ tb: Tube }>(
  {
    init: () => ({ tb: makeTube(N) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const pal = palette(color, accent);
      const om = TAU / 0.9; // loop rate
      const v = w * 0.24; // paper speed
      const x0 = w * 0.66, cy = h * 0.5;
      const tb = s.tb;
      for (let i = 0; i < N; i++) {
        const tau = t - TAIL * (1 - i / (N - 1));
        const B = w * 0.13 * (1 + 0.15 * Math.sin(tau * 0.9));
        tb.xs[i] = x0 - v * (t - tau) - B * Math.sin(om * tau);
        tb.ys[i] = cy - B * Math.cos(om * tau) * 0.95;
        const k = i / (N - 1);
        // tapers to nothing as it scrolls toward the left edge, full at the pen
        const fadeX = clamp((tb.xs[i] - w * 0.12) / (w * 0.3));
        tb.ws[i] = w * (0.03 + 0.05 * Math.pow(k, 0.7) * (0.3 + 0.7 * fadeX));
      }
      tb.n = N;
      drawTube(ctx, tb, w, h, pal, { shadow: w * 0.06, shadowAlpha: 0.25, glow: 0.35, spec: 0.6 });
      const hx = tb.xs[N - 1], hy = tb.ys[N - 1];
      const gr = w * 0.15;
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, gr);
      g.addColorStop(0, alpha(accent, 0.45));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(hx - gr, hy - gr, gr * 2, gr * 2);
      drawBall(ctx, hx, hy, w * 0.055, pal, {});
    },
  },
  'CursiveLoops',
);

export const cursiveLoopsMeta: LoaderMeta = {
  id: 'cursive-loops',
  name: 'Cursive Loops',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy pen tip circles over scrolling paper, laying a fat tapered tube of cursive loops.',
  tags: ['pen', 'handwriting', 'loops', 'cursive', 'tube'],
  component: CursiveLoops,
};
