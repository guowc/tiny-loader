import { createCanvasLoader, alpha, clamp, easeInOutCubic, easeInOutQuint, fract, type LoaderMeta } from '../../lib';
import { groove, ringArc, tint, turn } from './_material';

const P = 1.45, MIN = 0.05, A = 0.68;

/** The classic stretch-and-snap arc, rendered as a lit gradient tube in a soft groove. */
export const GradientArc = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.35, lw = w * 0.1;
      const k = Math.floor(t / P), p = fract(t / P);
      const head = easeInOutQuint(clamp(p / 0.6));
      const tail = easeInOutCubic(clamp((p - 0.38) / 0.62));
      const start = (k + tail) * A + t * 0.32;
      const len = MIN + (head - tail) * A;
      const speed = clamp((head - tail) * 2.2);
      groove(ctx, cx, cy, R, lw, color, 0.12);
      ringArc(ctx, cx, cy, R, lw, turn(start), turn(start + len), {
        tail: alpha(accent, 0.05),
        head: tint(accent, 0.55),
        glowA: 0.35 + 0.35 * speed,
        glowC: accent,
        headGlow: 0.35 + 0.25 * speed,
        spec: 0.55,
      });
    },
  },
  'GradientArc',
);

export const gradientArcMeta: LoaderMeta = {
  id: 'gradient-arc',
  name: 'Gradient Arc',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'The classic stretch-and-snap arc as a glossy gradient tube gliding in a soft groove.',
  tags: ['spinner', 'arc', 'stretch', 'classic'],
  component: GradientArc,
};
