import { createCanvasLoader, alpha, clamp, fract, smoothstep, TAU, type LoaderMeta } from '../../lib';
import { ball, glow, reflect, shadow } from './_solid';

const PERIOD = 1.05;

/** A lit sphere bouncing on a ballistic arc, squashing on impact over a breathing shadow and floor ripple. */
export const BounceBall3D = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const f = fract(t / PERIOD);
      const r = w * 0.17;
      const floor = w * 0.8;
      const top = w * 0.1;
      // ballistic: height = 4f(1-f), impact at f = 0 / 1
      const hgt = 4 * f * (1 - f);
      // squash around the contact moment (|f| near 0 or 1)
      const c = Math.min(f, 1 - f);
      const sq = Math.exp(-Math.pow(c / 0.045, 2)) * 0.32;
      const sx = 1 + sq, sy = 1 - sq;
      const cx = w / 2;
      const cy = floor - r * sy - hgt * (floor - top - 2 * r);
      // floor ripple ring from the last impact
      const age = f; // time since impact as fraction of period
      const rr = r * (0.8 + 2.4 * smoothstep(0, 0.7, age));
      const ra = (1 - smoothstep(0, 0.75, age)) * 0.8;
      ctx.lineWidth = w * 0.022 * (1 - age * 0.6);
      ctx.strokeStyle = alpha(accent, ra);
      ctx.beginPath();
      ctx.ellipse(cx, floor, rr, rr * 0.24, 0, 0, TAU);
      ctx.stroke();
      // shadow: tighter and darker as the ball nears the floor
      const near = 1 - hgt;
      glow(ctx, cx, floor, r * (1.9 - 0.8 * near), accent, 0.12 + 0.3 * near, 1, 0.22);
      shadow(ctx, cx, floor, r * (0.75 + 0.6 * near) * sx, r * 0.2 * (0.6 + 0.4 * near), 0.3 + 0.35 * near);
      // accent halo behind the ball, brightest at impact
      glow(ctx, cx, cy, r * 2, accent, 0.18 + 0.5 * clamp(sq * 3));
      const paint = (c: CanvasRenderingContext2D) => {
        c.save();
        c.translate(cx, cy);
        c.scale(sx, sy);
        ball(c, 0, 0, r, color, 1, accent);
        c.restore();
      };
      // glossy floor: the ball's mirror image fades in as it comes down
      reflect(ctx, w, floor, 0.12 + 0.2 * near, paint, 0.2);
      paint(ctx);
    },
  },
  'BounceBall3D',
);

export const bounceBall3dMeta: LoaderMeta = {
  id: 'bounce-ball-3d',
  name: 'Bounce Ball',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A lit sphere bounces and squashes over a breathing shadow and a floor ripple.',
  tags: ['ball', 'bounce', 'squash', 'shadow'],
  component: BounceBall3D,
};
