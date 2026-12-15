import { createCanvasLoader, alpha, mix, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { disc, glow, trail } from './_utils';

const P = 1.9;
const N = 3;

/** Three comets race one ring, bunching as they brake and fanning out as they surge, tails stretching with speed. */
export const CometTrio = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.33;
      ctx.strokeStyle = alpha(color, 0.08);
      ctx.lineWidth = w * 0.03;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();
      for (let i = N - 1; i >= 0; i--) {
        const ang = (tt: number) => {
          const u = tt / P - i * 0.085;
          const f = u - Math.floor(u);
          return TAU * (Math.floor(u) + easeInOutCubic(f)) - Math.PI / 2;
        };
        const pos = (tt: number): [number, number] => {
          const a = ang(tt);
          return [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
        };
        const k = 1 - i / N; // lead comet is boldest
        const size = w * (0.03 + 0.022 * k);
        const head = mix(color, accent, 0.25 + 0.6 * k);
        trail(ctx, pos, t, 0.2, size * 1.9, head, color, 26, 0.55 + 0.45 * k);
        const [x, y] = pos(t);
        glow(ctx, x, y, size * 3, accent, 0.25 + 0.35 * k);
        disc(ctx, x, y, size, mix(head, '#ffffff', 0.45));
      }
    },
  },
  'CometTrio',
);

export const cometTrioMeta: LoaderMeta = {
  id: 'orbit-comet-trio',
  name: 'Comet Trio',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three comets race one ring, bunching as they brake and fanning out as they surge.',
  tags: ['comet', 'ring', 'chase', 'trail', 'spinner'],
  component: CometTrio,
};
