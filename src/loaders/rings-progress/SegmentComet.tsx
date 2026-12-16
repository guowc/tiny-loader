import { createCanvasLoader, easeInOutSine, fract, lerp, mix, TAU, type LoaderMeta } from '../../lib';
import { glossy, glow } from './_material';

const N = 8, FALL = 0.55;

/** Apple-style eight-spoke spinner made of glossy capsules, lit by a continuously gliding comet. */
export const SegmentComet = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2;
      const r0 = w * 0.15, r1 = w * 0.38, th = w * 0.1;
      const c = fract(t / 0.95) * N;
      const lit: number[] = [];
      for (let i = 0; i < N; i++) {
        const d = fract((c - i) / N) * N;
        let a = Math.exp(-d * FALL);
        if (d > N - 1) a = lerp(Math.exp(-(N - 1) * FALL), 1, easeInOutSine(d - (N - 1)));
        lit.push(a);
      }
      // bloom behind the lit spokes
      for (let i = 0; i < N; i++) {
        if (lit[i] < 0.3) continue;
        const ang = (i / N) * TAU - Math.PI / 2, rm = (r0 + r1) / 2;
        glow(ctx, cx + Math.cos(ang) * rm, cy + Math.sin(ang) * rm, w * 0.2, accent, 0.4 * lit[i] ** 2);
      }
      for (let i = 0; i < N; i++) {
        const a = lit[i];
        const ang = (i / N) * TAU - Math.PI / 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const x0 = cx + ca * r0, y0 = cy + sa * r0, x1 = cx + ca * r1, y1 = cy + sa * r1;
        const bx = Math.min(x0, x1) - th / 2, by = Math.min(y0, y1) - th / 2;
        const build = () => {
          ctx.beginPath();
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang);
          ctx.roundRect(r0 - th / 2, -th / 2, r1 - r0 + th, th, th / 2);
          ctx.restore();
        };
        ctx.globalAlpha = 0.22 + 0.78 * a;
        glossy(ctx, build, bx, by, Math.abs(x1 - x0) + th, Math.abs(y1 - y0) + th, mix(color, accent, a * a), {
          spec: 0.25 + 0.4 * a,
          rim: 0.45,
          depth: 0.35,
          lift: 0.3,
        });
      }
      ctx.globalAlpha = 1;
    },
  },
  'SegmentComet',
);

export const segmentCometMeta: LoaderMeta = {
  id: 'segment-comet',
  name: 'Segment Comet',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Eight glossy capsule spokes lit by a smoothly gliding comet with a soft fading tail.',
  tags: ['spinner', 'spokes', 'ios', 'comet'],
  component: SegmentComet,
};
