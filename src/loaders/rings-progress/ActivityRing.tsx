import { createCanvasLoader, clamp, easeInOutCubic, fract, type LoaderMeta } from '../../lib';
import { glow, groove, ringArc, shade, tint, turn } from './_material';

const P = 2.8, OVER = 1.25;

/** Apple-Watch-style activity ring: a glossy gradient band closes past a full turn, its shadowed cap riding over its own tail. */
export const ActivityRing = createCanvasLoader(
  {
    draw: ({ ctx, t, w, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.34, lw = w * 0.15;
      const k = Math.floor(t / P), p = fract(t / P);
      const base = k * (OVER - 1);
      const head = OVER * easeInOutCubic(clamp(p / 0.52));
      const tail = OVER * easeInOutCubic(clamp((p - 0.6) / 0.4));
      const len = head - tail;
      // springy pop when the ring completes
      const x = clamp((p - 0.5) / 0.24);
      const pop = 1 + 0.06 * Math.sin(2 * Math.PI * x) * Math.exp(-2.5 * x);
      ctx.translate(cx, cy);
      ctx.scale(pop, pop);
      ctx.translate(-cx, -cy);
      const done = clamp((len - 0.9) / 0.2);
      glow(ctx, cx, cy, R * 1.45, accent, 0.12 + 0.18 * done);
      groove(ctx, cx, cy, R, lw, accent, 0.2);
      const bodyStart = Math.max(tail, head - 0.999);
      ringArc(ctx, cx, cy, R, lw, turn(base + bodyStart), turn(base + head), {
        tail: shade(accent, 0.3),
        head: tint(accent, 0.35),
        glowA: 0.25 + 0.3 * done,
        spec: 0.5,
        capShadow: 0.25 + 0.4 * clamp((len - 0.75) / 0.25),
      });
    },
  },
  'ActivityRing',
);

export const activityRingMeta: LoaderMeta = {
  id: 'activity-ring',
  name: 'Activity Ring',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy activity ring closes past a full turn, its shadowed cap riding over its tail, pops, then unwinds.',
  tags: ['progress', 'ring', 'fill', 'complete'],
  component: ActivityRing,
};
