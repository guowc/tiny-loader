import { createCanvasLoader, easeInOutCubic, fract, mix, TAU, type LoaderMeta } from '../../lib';
import { glow, groove, sphere } from './_material';

const N = 5, P = 2.0, DELAY = 0.085;
const SIZES = [0.068, 0.062, 0.056, 0.05, 0.044];

/** Five glossy beads chase around a groove, bunching at the top and fanning out as they accelerate. */
export const ChaseDots = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.35;
      groove(ctx, cx, cy, R, w * 0.13, color, 0.09);
      const pos: [number, number, number][] = [];
      for (let i = 0; i < N; i++) {
        const u = fract((t - i * DELAY) / P);
        const e = 0.25 * u + 0.75 * easeInOutCubic(u);
        // speed for the lead glow (derivative of the eased position)
        const a = e * TAU - Math.PI / 2;
        pos.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, u]);
      }
      const sp = 0.5 - 0.5 * Math.cos(TAU * pos[0][2]);
      glow(ctx, pos[0][0], pos[0][1], w * (0.17 + 0.05 * sp), accent, 0.55 + 0.2 * sp);
      for (let i = N - 1; i >= 0; i--) {
        const [x, y] = pos[i];
        ctx.globalAlpha = 1 - i * 0.12;
        sphere(ctx, x, y, w * SIZES[i], i === 0 ? accent : mix(color, accent, 0.12 * (N - i)), 0.7);
      }
      ctx.globalAlpha = 1;
    },
  },
  'ChaseDots',
);

export const chaseDotsMeta: LoaderMeta = {
  id: 'chase-dots',
  name: 'Chase Dots',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Five glossy beads chase around a soft groove, bunching up and fanning out as they accelerate.',
  tags: ['spinner', 'dots', 'chase', 'easing'],
  component: ChaseDots,
};
