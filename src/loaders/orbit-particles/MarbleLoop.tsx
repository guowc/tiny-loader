import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { disc, glow, trail } from './_utils';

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

      // groove
      ctx.strokeStyle = alpha(color, 0.07);
      ctx.lineWidth = w * 0.07;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = alpha(color, 0.16);
      ctx.lineWidth = w * 0.012;
      ctx.beginPath();
      ctx.arc(cx, cy, R + w * 0.035, 0, TAU);
      ctx.stroke();

      trail(ctx, pos, t, 0.2, w * 0.075, mix(color, accent, 0.4 + 0.5 * speed), color, 26, 0.35 + 0.45 * speed);
      const [x, y] = pos(t);
      const a = th(t) + Math.PI / 2;
      glow(ctx, x, y, w * (0.12 + 0.05 * speed), accent, 0.3 + 0.4 * speed);
      // marble stretches along the groove at speed, pressed outward at the bottom
      const r = w * 0.058;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a + Math.PI / 2);
      ctx.scale(1 + 0.22 * speed, 1 - 0.14 * speed);
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, 0, 0, 0, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, mix(color, accent, 0.25 + 0.4 * speed));
      disc(ctx, 0, 0, r, g);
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
