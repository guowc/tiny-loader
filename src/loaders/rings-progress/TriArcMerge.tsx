import { createCanvasLoader, clamp, easeInOutQuint, easeOutCubic, fract, type LoaderMeta } from '../../lib';
import { spring } from './_utils';
import { groove, ringArc, shade, tint, turn } from './_material';

const P = 1.7, REST = 1 / 3 - 0.07, SHORT = 0.06;

/** Three glossy arcs shrink to beads as they whirl a third of a turn, then spring shut into a ring. */
export const TriArcMerge = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.35, lw = w * 0.1;
      const k = Math.floor(t / P), p = fract(t / P);
      const rot = (k + easeInOutQuint(clamp(p / 0.72))) * (2 / 3);
      const s = p < 0.3 ? easeOutCubic(p / 0.3) : 1 - spring((p - 0.3) / 0.55, 5, 2.4);
      const len = Math.min(1 / 3 - 0.03, REST - (REST - SHORT) * s);
      groove(ctx, cx, cy, R, lw, color, 0.07);
      for (let i = 2; i >= 0; i--) {
        const st = rot + i / 3 - len / 2;
        const c = i === 0 ? accent : color;
        ringArc(ctx, cx, cy, R, lw, turn(st), turn(st + len), {
          tail: shade(c, i === 0 ? 0.35 : 0.45),
          head: tint(c, i === 0 ? 0.35 : 0.1),
          glowA: i === 0 ? 0.45 + 0.3 * s : 0,
          glowC: accent,
          headGlow: i === 0 ? 0.25 + 0.3 * s : 0,
          spec: 0.5,
        });
      }
    },
  },
  'TriArcMerge',
);

export const triArcMergeMeta: LoaderMeta = {
  id: 'tri-arc-merge',
  name: 'Tri-Arc Merge',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three glossy arcs shrink to beads as they whirl, then spring shut into a ring.',
  tags: ['spinner', 'arcs', 'spring', 'snap'],
  component: TriArcMerge,
};
