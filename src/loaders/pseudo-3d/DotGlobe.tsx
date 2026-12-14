import { fract, createCanvasLoader, alpha, mix, fibonacciSphere, project, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { near01, rotXYZ } from './_utils';

/** A dotted globe rotating on a tilted axis while bright bands of latitude shimmer pole to pole. */
export const DotGlobe = createCanvasLoader<{ pts: Vec3[] }>(
  {
    init: () => ({ pts: fibonacciSphere(240) }),
    draw: ({ ctx, t, w, color, accent }, s) => {
      const cx = w / 2, cy = w / 2, R = w * 0.36;
      // atmosphere
      const g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.35);
      g.addColorStop(0, alpha(accent, 0));
      g.addColorStop(0.55, alpha(accent, 0.12));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, w);
      const spin = t * 0.55;
      const sweep = fract(t / 2.6); // shimmer travels from north to south
      const dotR = Math.max(0.55, w / 115);
      for (let pass = 0; pass < 2; pass++) {
        for (const p of s.pts) {
          const q = rotXYZ(rotXYZ(p, 0, spin), 0.38, 0, 0.22);
          if ((pass === 0) !== q[2] > 0) continue; // back hemisphere first
          const [x, y, sc, z] = project(q, cx, cy, R, 4);
          const d = near01(z);
          // latitude in 0..1 (north → south) in the globe's own frame
          const lat = (1 - p[1]) / 2;
          let band = Math.abs(lat - (sweep * 1.4 - 0.2));
          band = Math.exp(-(band * band) / 0.006);
          const a = (0.1 + 0.6 * d * d) + band * (0.25 + 0.6 * d);
          ctx.fillStyle = band > 0.05 ? mix(color, accent, band, Math.min(1, a)) : alpha(color, a);
          const r = dotR * sc * (0.75 + 0.45 * d + band * 0.5);
          ctx.beginPath();
          ctx.arc(x, y, r, 0, TAU);
          ctx.fill();
        }
      }
    },
  },
  'DotGlobe',
);

export const dotGlobeMeta: LoaderMeta = {
  id: 'dot-globe',
  name: 'Dot Globe',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A dotted globe turning on a tilted axis with a shimmer sweeping across latitudes.',
  tags: ['globe', 'sphere', 'dots', 'fibonacci'],
  component: DotGlobe,
};
