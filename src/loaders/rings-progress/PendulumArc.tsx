import { createCanvasLoader, mix, TAU, type LoaderMeta } from '../../lib';
import { groove, ringArc, shade, tint, turn } from './_material';

const P = 1.7, AMP = 0.36;

/** A glossy arc swings along the ring like a pendulum, brightest at its leading end, stretching at the bottom. */
export const PendulumArc = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.35, lw = w * 0.11;
      const ph = (TAU * t) / P;
      const c = 0.5 + AMP * Math.sin(ph); // centre, 0.5 = bottom
      const vel = Math.cos(ph);
      const v = Math.abs(vel);
      const len = 0.05 + 0.2 * v * v;
      const lead = 0.025 * vel;
      groove(ctx, cx, cy, R, lw, color, 0.11);
      const a0 = c - len / 2 + lead;
      // the leading end is brightest; the gradient crossfades through symmetric as the swing reverses
      ringArc(ctx, cx, cy, R, lw, turn(a0), turn(a0 + len), {
        tail: shade(accent, 0.25),
        head: tint(accent, 0.5),
        stops: [
          [0, mix(shade(accent, 0.25), tint(accent, 0.5), (1 - vel) / 2)],
          [1, mix(shade(accent, 0.25), tint(accent, 0.5), (1 + vel) / 2)],
        ],
        glowA: 0.35 + 0.35 * v,
        glowC: accent,
        spec: 0.5,
      });
    },
  },
  'PendulumArc',
);

export const pendulumArcMeta: LoaderMeta = {
  id: 'pendulum-arc',
  name: 'Pendulum Arc',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy arc swings along the ring like a pendulum, stretching at the bottom and gathering at each end.',
  tags: ['spinner', 'pendulum', 'gravity', 'arc'],
  component: PendulumArc,
};
