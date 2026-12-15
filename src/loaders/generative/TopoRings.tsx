import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { dot, glow, tracePoly } from './_utils';

const RINGS = 5;
const SEG = 72;

/** Five contour lines of a soft hill whose summit drifts; a bright isoline pulse climbs from base to peak. */
export const TopoRings = createCanvasLoader<{ buf: Float32Array }>(
  {
    init: () => ({ buf: new Float32Array(SEG * 2) }),
    draw: ({ ctx, t, w, color, accent }, s) => {
      const k = w / 100;
      // summit drifts on a slow Lissajous loop
      const px = 50 + 9 * Math.sin(t * 0.7), py = 50 + 7 * Math.sin(t * 0.9 + 1.1);
      const pulse = (t / 2.4) % 1; // 0 = base ring, 1 = summit
      glow(ctx, px * k, py * k, w * 0.32, accent, 0.28);
      ctx.lineJoin = 'round';
      for (let r = 0; r < RINGS; r++) {
        const q = r / (RINGS - 1); // 0 outer .. 1 inner
        const cx = 50 + (px - 50) * q * 0.95, cy = 50 + (py - 50) * q * 0.95;
        const base = 39 - 31 * q;
        const amp = 0.11 * (1 - q * 0.6);
        for (let i = 0; i < SEG; i++) {
          const a = (i / SEG) * TAU;
          const rr =
            base *
            (1 +
              amp * Math.sin(2 * a + t * 0.6 + q * 1.4) +
              amp * 0.7 * Math.sin(3 * a - t * 0.45 + q * 2.1));
          s.buf[i * 2] = (cx + Math.cos(a) * rr) * k;
          s.buf[i * 2 + 1] = (cy + Math.sin(a) * rr) * k;
        }
        const d = Math.abs(-1.2 + pulse * (RINGS + 1.4) - r);
        const hi = Math.max(0, 1 - d / 1.1);
        const he = hi * hi * (3 - 2 * hi);
        tracePoly(ctx, s.buf, SEG, true);
        if (he > 0.02) {
          ctx.lineWidth = w * 0.075;
          ctx.strokeStyle = alpha(accent, 0.18 * he);
          ctx.stroke();
        }
        ctx.lineWidth = Math.max(1, w * (0.022 + 0.01 * he));
        ctx.strokeStyle = mix(color, accent, he * 0.85, 0.35 + 0.35 * q + 0.3 * he);
        ctx.stroke();
      }
      dot(ctx, px * k, py * k, w * 0.028, mix(accent, '#ffffff', 0.3));
    },
  },
  'TopoRings',
);

export const topoRingsMeta: LoaderMeta = {
  id: 'topo-rings',
  name: 'Topo Rings',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Five contour lines of a drifting hill, with a bright isoline pulse climbing to the summit.',
  tags: ['topography', 'contours', 'isolines', 'map'],
  component: TopoRings,
};
