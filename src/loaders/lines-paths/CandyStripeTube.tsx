import { createCanvasLoader, alpha, fract, TAU, type LoaderMeta } from '../../lib';
import { drawTube, makeTube, palette, ribbonPath, tubeGloss, type Tube } from './_utils';

const N = 64;
const STRIPES = 7;

/** A fat glossy candy tube undulates in a slow S while bright diagonal stripes stream along it like a barber pole. */
export const CandyStripeTube = createCanvasLoader<{ tb: Tube; s: Float32Array }>(
  {
    init: () => ({ tb: makeTube(N), s: new Float32Array(N) }),
    draw: ({ ctx, t, w, h, color, accent }, st) => {
      const pal = palette(color, accent);
      const cx = w / 2, cy = h * 0.48;
      const tb = st.tb;
      const W = w * 0.13;
      for (let i = 0; i < N; i++) {
        const v = i / (N - 1);
        tb.xs[i] = cx + (v - 0.5) * w * 0.66;
        tb.ys[i] = cy + w * 0.11 * Math.sin(v * TAU * 0.85 - t * 1.6 + 0.6) * Math.sin(Math.PI * (0.15 + 0.7 * v));
        tb.ws[i] = W;
      }
      tb.n = N;
      // arc length per point
      let L = 0;
      st.s[0] = 0;
      for (let i = 1; i < N; i++) {
        L += Math.hypot(tb.xs[i] - tb.xs[i - 1], tb.ys[i] - tb.ys[i - 1]);
        st.s[i] = L;
      }
      drawTube(ctx, tb, w, h, pal, { shadow: w * 0.12, shadowAlpha: 0.3, glow: 0.45, spec: 0 });
      // diagonal stripes: each band's lit edge leads its shaded edge by a skew
      const lambda = L / STRIPES;
      const flow = t * 0.9;
      const skew = W * 0.55;
      const pos = (sv: number) => {
        // interpolate centre + normal at arc length sv
        let i = 0;
        while (i < N - 2 && st.s[i + 1] < sv) i++;
        const f = Math.min(1, Math.max(0, (sv - st.s[i]) / (st.s[i + 1] - st.s[i] || 1)));
        const x = tb.xs[i] + (tb.xs[i + 1] - tb.xs[i]) * f, y = tb.ys[i] + (tb.ys[i + 1] - tb.ys[i]) * f;
        const a = Math.atan2(tb.ys[i + 1] - tb.ys[i], tb.xs[i + 1] - tb.xs[i]);
        return [x, y, -Math.sin(a), Math.cos(a)];
      };
      ctx.save();
      // clip to the lit core so stripes wrap round the tube
      // stripes live on the lit core, so the tube's shaded edge still wraps round them
      ctx.beginPath();
      ribbonPath(ctx, tb, 0, N - 1, 0.74, -0.07, -0.1);
      ctx.clip();
      const sg = ctx.createLinearGradient(w * 0.15, h * 0.2, w * 0.85, h * 0.85);
      sg.addColorStop(0, alpha(color, 0.95));
      sg.addColorStop(1, alpha(color, 0.55));
      ctx.fillStyle = sg;
      for (let k = -2; k <= STRIPES + 1; k++) {
        const s0 = (k + fract(flow)) * lambda;
        const s1 = s0 + lambda * 0.42;
        ctx.beginPath();
        const steps = 6;
        for (let j = 0; j <= steps; j++) {
          const sv = s0 + ((s1 - s0) * j) / steps;
          const [x, y, nx, ny] = pos(Math.min(L, Math.max(0, sv + skew * 0.5)));
          j ? ctx.lineTo(x + nx * W, y + ny * W) : ctx.moveTo(x + nx * W, y + ny * W);
        }
        for (let j = steps; j >= 0; j--) {
          const sv = s0 + ((s1 - s0) * j) / steps;
          const [x, y, nx, ny] = pos(Math.min(L, Math.max(0, sv - skew * 0.5)));
          ctx.lineTo(x - nx * W, y - ny * W);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      tubeGloss(ctx, tb, 0, N - 1, 0.7);
    },
  },
  'CandyStripeTube',
);

export const candyStripeTubeMeta: LoaderMeta = {
  id: 'candy-stripe-tube',
  name: 'Candy Stripe Tube',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A fat glossy candy tube undulates while diagonal stripes stream along it like a barber pole.',
  tags: ['candy', 'stripes', 'barber pole', 'tube', 'flow'],
  component: CandyStripeTube,
};
