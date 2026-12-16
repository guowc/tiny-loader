import { createCanvasLoader, mix, fract, clamp, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { backOut, glow, sphere } from './_utils';

const N = 4;
const C = 2.8;

/** A 4×4 dot grid spirals inward into one glowing core, pulses, then springs back out into formation. */
export const GridGather = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const cx = w / 2, cy = h / 2;
      const step = 18 * u;
      const p = fract(t / C);
      const g = easeInOutCubic(clamp(p / 0.38)); // gather
      const b = backOut(clamp((p - 0.52) / 0.32), 2); // burst
      const m = 1 - g + g * b; // radial scale: 1 → 0 → (overshoot) → 1
      const ang = (Math.PI / 2) * (g + b); // a quarter turn in, a quarter out — the grid maps onto itself
      const core = smoothstep(0.26, 0.4, p) * (1 - smoothstep(0.52, 0.66, p));
      const beat = core * (1 + 0.12 * Math.sin(clamp((p - 0.38) / 0.16) * Math.PI));
      glow(ctx, cx, cy, 34 * u, accent, 0.12 + 0.3 * core);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const r0 = 4.1 * u;
      const travel = Math.sin(Math.PI * clamp(p / 0.38)) + Math.sin(Math.PI * clamp((p - 0.52) / 0.32));
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const gx = (i - (N - 1) / 2) * step, gy = (j - (N - 1) / 2) * step;
          const x = cx + (gx * ca - gy * sa) * m, y = cy + (gx * sa + gy * ca) * m;
          const a = 1 - core * 0.85;
          const tv = clamp(travel);
          if (tv > 0.2) glow(ctx, x, y, r0 * 2.6, accent, 0.25 * tv * a);
          sphere(ctx, x, y, r0 * (1 + 0.12 * tv), mix(mix(color, '#000000', 0.25), accent, clamp(travel * 0.7)), (0.7 + 0.3 * tv) * a);
        }
      if (beat > 0.01) {
        glow(ctx, cx, cy, 22 * u * beat, accent, 0.5 * beat);
        sphere(ctx, cx, cy, 13 * u * beat, accent, Math.min(1, beat * 1.1));
      }
    },
  },
  'GridGather',
);

export const gridGatherMeta: LoaderMeta = {
  id: 'grid-gather',
  name: 'Grid Gather',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A 4×4 dot grid spirals into one glowing core, pulses, then springs back into formation.',
  tags: ['grid', 'dots', 'gather', 'spiral', 'spring'],
  component: GridGather,
};
