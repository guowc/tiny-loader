import { createCanvasLoader, mix, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { band, glow, shadow, sphere, trail } from './_utils';

const P = 1.9;
const N = 3;

/** Three glossy beads race a recessed ring, bunching as they brake and fanning out as they surge, tails stretching with speed. */
export const CometTrio = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.32;
      band(ctx, cx, cy, R, w * 0.085, color, 0.13);
      for (let i = N - 1; i >= 0; i--) {
        const ang = (tt: number) => {
          const u = tt / P - i * 0.085;
          const f = u - Math.floor(u);
          return TAU * (Math.floor(u) + easeInOutCubic(f)) - Math.PI / 2;
        };
        const pos = (tt: number): [number, number] => {
          const a = ang(tt);
          return [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
        };
        const k = 1 - i / N; // lead bead is boldest
        const size = w * (0.034 + 0.022 * k);
        const head = mix(color, accent, 0.3 + 0.7 * k);
        trail(ctx, pos, t, 0.2, size * 1.7, head, color, 26, 0.5 + 0.4 * k);
        const [x, y] = pos(t);
        if (i === 0) glow(ctx, x, y, size * 3.2, accent, 0.5);
        shadow(ctx, x + size * 0.2, y + size * 0.5, size * 1.15, size * 0.7, 0.35);
        sphere(ctx, x, y, size, head);
      }
    },
  },
  'CometTrio',
);

export const cometTrioMeta: LoaderMeta = {
  id: 'orbit-comet-trio',
  name: 'Comet Trio',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three glossy beads race a recessed ring, bunching as they brake and fanning out as they surge.',
  tags: ['beads', 'ring', 'chase', 'trail', 'spinner'],
  component: CometTrio,
};
