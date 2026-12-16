import { createCanvasLoader, easeInOutCubic, clamp, fract, type LoaderMeta } from '../../lib';
import { easeOutBack } from './_utils';
import { contactShadow, glossy, glow, sphere, tint } from './_material';

const PERIOD = 2.8;
const SIGN: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

/** A glossy disc splits into halves, then quarters, whips a quarter turn with overshoot, and seals back into one. */
export const SplitCircle = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const sc = w / 100, R = 29 * sc, cx = 50 * sc, cy = 48 * sc;
      const cyc = t / PERIOD;
      const p = fract(cyc);
      const e = (a: number, d: number) => easeInOutCubic(clamp((p - a) / d));
      const halves = e(0.0, 0.22) * (1 - e(0.66, 0.26));
      const quarters = e(0.14, 0.22) * (1 - e(0.6, 0.26));
      const spin = ((Math.floor(cyc) + easeOutBack(clamp((p - 0.32) / 0.34), 2.4)) * Math.PI) / 2;
      const gap = 0.9 * sc;
      contactShadow(ctx, cx, 89 * sc, (26 + 6 * halves) * sc, 4.5 * sc, 0.3 - 0.08 * quarters);
      glow(ctx, cx, cy, 30 * sc, accent, 0.2 + 0.35 * quarters);
      for (let k = 0; k < 4; k++) {
        const [sx, sy] = SIGN[k];
        const lx = sx * (gap + 8 * sc * halves), ly = sy * (gap + 8 * sc * quarters);
        const s = 1 - 0.12 * quarters;
        const ca = Math.cos(spin), sa = Math.sin(spin);
        const ox = cx + lx * ca - ly * sa, oy = cy + lx * sa + ly * ca;
        const build = () => {
          ctx.beginPath();
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(spin + (k * Math.PI) / 2);
          ctx.scale(s, s);
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, R, 0, Math.PI / 2);
          ctx.closePath();
          ctx.restore();
        };
        const c = k % 2 ? accent : color;
        glossy(ctx, build, cx - R, cy - R, 2 * R, 2 * R, c, { spec: 0.5, rim: 0.5, depth: k % 2 ? 0.4 : 0.5, lift: 0.35, rimW: sc * 1.1 });
      }
      if (quarters > 0.02) {
        ctx.globalAlpha = quarters;
        glow(ctx, cx, cy, 12 * sc, accent, 0.7);
        sphere(ctx, cx, cy, (1.5 + 4 * quarters) * sc, tint(accent, 0.4), 0.7);
        ctx.globalAlpha = 1;
      }
    },
  },
  'SplitCircle',
);

export const splitCircleMeta: LoaderMeta = {
  id: 'geo-split-circle',
  name: 'Split Circle',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy disc splits into quarters, whips a quarter turn with overshoot and seals back together.',
  tags: ['circle', 'split', 'quarters', 'rejoin'],
  component: SplitCircle,
};
