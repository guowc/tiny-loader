import { createCanvasLoader, fract, type LoaderMeta } from '../../lib';
import { easeOutBack, win } from './_utils';
import { contactShadow, glossy, glow } from './_material';

const BEAT = 0.9;
const S = 46;

/** Two glossy tiles leapfrog in 45° snaps, opening into an eight-point star badge and closing back into one. */
export const Octagram = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const sc = w / 100, cx = 50 * sc, cy = 48 * sc, s = S * sc, r = 6 * sc;
      const b = t / BEAT;
      const k = Math.floor(b);
      const p = fract(b);
      const e = easeOutBack(win(p, 0.12, 0.62), 2.6);
      const mover = k % 2;
      const steps = [Math.ceil(k / 2), Math.floor(k / 2)];
      const rotA = ((steps[0] + (mover === 0 ? e : 0)) * Math.PI) / 4;
      const rotB = ((steps[1] + (mover === 1 ? e : 0)) * Math.PI) / 4;
      const diff = Math.abs((((rotA - rotB) * 180) / Math.PI % 90 + 90) % 90);
      const star = Math.min(diff, 90 - diff) / 45;
      const sq = (rot: number, ox = 0, oy = 0) => () => {
        ctx.beginPath();
        ctx.save();
        ctx.translate(cx + ox, cy + oy);
        ctx.rotate(rot);
        ctx.roundRect(-s / 2, -s / 2, s, s, r);
        ctx.restore();
      };
      contactShadow(ctx, cx, 89 * sc, (27 + 5 * star) * sc, 4.5 * sc, 0.3);
      glow(ctx, cx, cy, 44 * sc, accent, 0.15 + 0.3 * star);
      const H = s * 0.72;
      glossy(ctx, sq(rotB), cx - H, cy - H, 2 * H, 2 * H, color, { spec: 0.35, rim: 0.5, depth: 0.55, lift: 0.2 });
      // the front tile casts a soft shadow on the back one
      ctx.save();
      ctx.filter = `blur(${(2.2 * sc).toFixed(2)}px)`;
      sq(rotA, 1.2 * sc, 2.4 * sc)();
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fill();
      ctx.restore();
      glossy(ctx, sq(rotA), cx - H, cy - H, 2 * H, 2 * H, accent, { spec: 0.55, rim: 0.55, depth: 0.4, lift: 0.4 });
    },
  },
  'Octagram',
);

export const octagramMeta: LoaderMeta = {
  id: 'geo-octagram',
  name: 'Octagram',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Two glossy tiles leapfrog in springy 45° snaps, opening into an eight-point star and closing again.',
  tags: ['octagram', 'squares', 'star', 'leapfrog'],
  component: Octagram,
};
