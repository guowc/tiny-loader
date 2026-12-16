import { createCanvasLoader, alpha, clamp, fract, easeInOutCubic, type LoaderMeta } from '../../lib';
import { catmull, drawTube, makeTube, palette, resample, type Tube } from './_utils';

const N = 110;
const P = 2.6;

// A loop-de-loop swoosh (box units, centred).
const PATH = [
  [-0.38, 0.2], [-0.2, 0.2], [0.0, 0.08], [0.1, -0.12], [0.02, -0.3], [-0.14, -0.22],
  [-0.1, 0.02], [0.08, 0.18], [0.26, 0.14], [0.4, -0.04],
];
const PX = new Float32Array(N), PY = new Float32Array(N);
{
  const M = 400;
  const px = new Float32Array(M), py = new Float32Array(M);
  for (let i = 0; i < M; i++) [px[i], py[i]] = catmull(PATH, i / (M - 1));
  const tmp = makeTube(N);
  resample(px, py, M, tmp, N);
  PX.set(tmp.xs);
  PY.set(tmp.ys);
}

/** One fat paint stroke sweeps a loop-de-loop across the box, its brush tapering, then the tail chases it away. */
export const PaintSwoosh = createCanvasLoader<{ tb: Tube }>(
  {
    init: () => ({ tb: makeTube(N) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const pal = palette(color, accent);
      const u = fract(t / P);
      const cx = w / 2, cy = h * 0.5;
      // two overlapping passes (this cycle and the tail end of the last) keep the loop seamless
      for (const g of [u + 1, u]) {
        const head = easeInOutCubic(clamp(g / 0.6));
        const tail = easeInOutCubic(clamp((g - 0.42) / 0.78));
        const ia = Math.floor(tail * (N - 1)), ib = Math.ceil(head * (N - 1));
        if (ib - ia < 2) continue;
        const tb = s.tb;
        const span = Math.max(1, ib - ia);
        for (let i = 0; i < N; i++) {
          tb.xs[i] = cx + PX[i] * w;
          tb.ys[i] = cy + PY[i] * w;
          const q = clamp((i - ia) / span);
          // brush: tapered entry, full body, rounded loaded tip
          tb.ws[i] = w * 0.1 * (0.3 + 0.7 * Math.pow(Math.sin((Math.PI / 2) * Math.min(1, q * 1.6)), 0.8));
        }
        tb.n = N;
        // along-stroke gradient: pale where the brush started, saturated at the wet tip
        const x0 = tb.xs[ia], y0 = tb.ys[ia], x1 = tb.xs[ib], y1 = tb.ys[ib];
        const core = ctx.createLinearGradient(x0, y0, x1, y1);
        core.addColorStop(0, pal.light);
        core.addColorStop(1, pal.mid);
        const glow = 0.3 + 0.4 * Math.sin(Math.PI * clamp(g / 0.8));
        drawTube(ctx, tb, w, h, pal, { a: ia, b: ib, shadow: w * 0.07, shadowAlpha: 0.28, glow, core, spec: 0.6 });
        // wet tip bloom while drawing
        if (g < 0.7) {
          const gr = w * 0.13;
          const gg = ctx.createRadialGradient(x1, y1, 0, x1, y1, gr);
          gg.addColorStop(0, alpha(accent, 0.45 * (1 - clamp((g - 0.5) / 0.2))));
          gg.addColorStop(1, alpha(accent, 0));
          ctx.fillStyle = gg;
          ctx.fillRect(x1 - gr, y1 - gr, gr * 2, gr * 2);
        }
      }
    },
  },
  'PaintSwoosh',
);

export const paintSwooshMeta: LoaderMeta = {
  id: 'paint-swoosh',
  name: 'Paint Swoosh',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A fat glossy paint stroke sweeps a loop-de-loop, then its tail chases it off.',
  tags: ['paint', 'brush', 'stroke', 'loop', 'swoosh'],
  component: PaintSwoosh,
};
