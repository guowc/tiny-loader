import { createCanvasLoader, mix, TAU, type LoaderMeta } from '../../lib';
import { band, glow, shadow, sphere, trail } from './_utils';

const P = 1.9;
const A = 0.72; // how much gravity slows the marble over the top

/** A heavy marble loops the loop inside a round groove — crawling over the top, rocketing through the bottom. */
export const MarbleLoop = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.32;
      // angle from the bottom; d(theta)/du = 2π(1 + A cos 2πu) -> fastest at bottom (u=0), slowest at top
      const th = (tt: number) => {
        const u = tt / P;
        return TAU * u + A * Math.sin(TAU * u);
      };
      const pos = (tt: number): [number, number] => {
        const a = th(tt) + Math.PI / 2;
        return [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
      };
      const speed = (1 + A * Math.cos((TAU * t) / P)) / (1 + A); // 0..1

      // recessed groove: solid band with a shaded inner wall
      band(ctx, cx, cy, R, w * 0.11, color, 0.13);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = w * 0.035;
      ctx.beginPath();
      ctx.arc(cx, cy, R - w * 0.03, 0, TAU);
      ctx.stroke();

      trail(ctx, pos, t, 0.2, w * 0.075, mix(color, accent, 0.4 + 0.5 * speed), color, 26, 0.35 + 0.45 * speed);
      const [x, y] = pos(t);
      const a = th(t) + Math.PI / 2;
      glow(ctx, x, y, w * (0.12 + 0.05 * speed), accent, 0.3 + 0.4 * speed);
      // marble stretches along the groove at speed, pressed outward at the bottom
      const r = w * 0.066;
      // contact shadow pressed into the outer wall
      shadow(ctx, cx + Math.cos(a) * (R + r * 0.45), cy + Math.sin(a) * (R + r * 0.45), r * 1.2, r * 1.2, 0.3 + 0.15 * speed);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a + Math.PI / 2);
      ctx.scale(1 + 0.22 * speed, 1 - 0.14 * speed);
      ctx.rotate(-(a + Math.PI / 2)); // keep the light fixed top-left
      sphere(ctx, 0, 0, r, mix(color, accent, 0.35 + 0.55 * speed));
      ctx.restore();
    },
  },
  'MarbleLoop',
);

export const marbleLoopMeta: LoaderMeta = {
  id: 'orbit-marble-loop',
  name: 'Marble Loop',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A heavy marble loops the loop in a round groove, crawling over the top and rocketing through the bottom.',
  tags: ['marble', 'loop', 'gravity', 'groove', 'momentum'],
  component: MarbleLoop,
};
