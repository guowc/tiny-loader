import { createCanvasLoader, alpha, TAU, type LoaderMeta } from '../../lib';
import { drawBall, drawTube, makeTube, palette, type Tube } from './_utils';

const N = 26;
const P = 1.8;

/** A glossy bead swings on a thick soft cord; the cord bows behind the bead and the glow peaks as it sweeps through the bottom. */
export const SwingCord = createCanvasLoader<{ tb: Tube }>(
  {
    init: () => ({ tb: makeTube(N) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const pal = palette(color, accent);
      const ph = (t / P) * TAU;
      const px = w / 2, py = h * 0.17;
      const Lc = w * 0.48;
      const A = 0.62;
      const th = A * Math.sin(ph);
      const thLag = A * 0.72 * Math.sin(ph - 0.55);
      const speed = Math.abs(Math.cos(ph)); // 1 at the bottom
      const bx = px + Math.sin(th) * Lc, by = py + Math.cos(th) * Lc;
      const mx = px + Math.sin(thLag) * Lc * 0.5, my = py + Math.cos(thLag) * Lc * 0.5;
      const cxq = 2 * mx - (px + bx) / 2, cyq = 2 * my - (py + by) / 2;
      const tb = s.tb;
      for (let i = 0; i < N; i++) {
        const v = i / (N - 1);
        tb.xs[i] = (1 - v) * (1 - v) * px + 2 * v * (1 - v) * cxq + v * v * bx;
        tb.ys[i] = (1 - v) * (1 - v) * py + 2 * v * (1 - v) * cyq + v * v * by;
        tb.ws[i] = w * (0.04 + 0.008 * v);
      }
      tb.n = N;
      // floor shadow follows the bead
      ctx.save();
      ctx.filter = `blur(${(w * 0.022).toFixed(1)}px)`;
      ctx.fillStyle = `rgba(0,0,0,${(0.22 + 0.14 * speed).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(bx, h * 0.9, w * (0.07 + 0.03 * speed), w * 0.02, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      // speed trail bloom
      const gr = w * 0.2;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, gr);
      g.addColorStop(0, alpha(accent, 0.2 + 0.35 * speed));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(bx - gr, by - gr, gr * 2, gr * 2);
      drawTube(ctx, tb, w, h, pal, { glow: 0.25, spec: 0.55 });
      // pin
      drawBall(ctx, px, py, w * 0.04, pal, {});
      // bead stretches a touch along its path at speed
      drawBall(ctx, bx, by + w * 0.02, w * 0.1, pal, { glow: 0.3 + 0.5 * speed, sx: 1 + 0.05 * speed, sy: 1 - 0.04 * speed });
    },
  },
  'SwingCord',
);

export const swingCordMeta: LoaderMeta = {
  id: 'swing-cord',
  name: 'Swing Cord',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy bead swings on a thick soft cord that bows behind it, glowing as it sweeps through.',
  tags: ['pendulum', 'cord', 'swing', 'bead', 'tube'],
  component: SwingCord,
};
