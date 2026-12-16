import { createCanvasLoader, alpha, TAU, type LoaderMeta } from '../../lib';
import { glow, groove, ringArc, sphere, tint, turn } from './_material';

/** A light-trail comet surges around a groove, led by a glossy glowing bead. */
export const ConicComet = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.35, lw = w * 0.085;
      const u = t / 1.35;
      // the head surges and eases once per lap
      const head = u - (0.32 * Math.sin(TAU * u)) / TAU;
      const span = 0.58 + 0.16 * Math.sin(TAU * u - 0.6);
      const surge = 0.5 + 0.5 * Math.cos(TAU * u);
      groove(ctx, cx, cy, R, lw, color, 0.11);
      ringArc(ctx, cx, cy, R, lw, turn(head - span), turn(head), {
        tail: alpha(accent, 0),
        head: tint(accent, 0.5),
        stops: [[0, alpha(accent, 0)], [0.55, alpha(accent, 0.5)], [0.92, tint(accent, 0.45)], [1, tint(accent, 0.7)]],
        glowA: 0.5,
        glowC: alpha(accent, 0.8),
        spec: 0.4,
      });
      const a = turn(head);
      const hx = cx + Math.cos(a) * R, hy = cy + Math.sin(a) * R;
      glow(ctx, hx, hy, lw * (1.6 + 0.4 * surge), accent, 0.55 + 0.2 * surge);
      sphere(ctx, hx, hy, lw * 0.62, tint(accent, 0.7), 0.8);
    },
  },
  'ConicComet',
);

export const conicCometMeta: LoaderMeta = {
  id: 'conic-comet',
  name: 'Conic Comet',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A light-trail comet surges around a soft groove, led by a glossy glowing bead.',
  tags: ['spinner', 'comet', 'gradient', 'glow'],
  component: ConicComet,
};
