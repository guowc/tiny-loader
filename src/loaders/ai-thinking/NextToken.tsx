import { createCanvasLoader, alpha, mix, fract, smoothstep, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { easeOutBack, glow } from './_utils';
import { groove, sphere } from './_material';

const P = 1.05;
const STEP = 18;
const X0 = 23;

/** Recessed socket: dark inner shadow at the top, faint lip at the bottom. */
function socket(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a: number) {
  if (a <= 0.01 || r <= 0.3) return;
  ctx.fillStyle = alpha(color, 0.1 * a);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  const g = ctx.createLinearGradient(0, y - r, 0, y + r);
  g.addColorStop(0, `rgba(0,0,0,${(0.45 * a).toFixed(3)})`);
  g.addColorStop(0.5, 'rgba(0,0,0,0)');
  g.addColorStop(1, alpha(color, 0.16 * a));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** Next-token prediction: in a solid tray, an empty socket pops full with a glossy token, then the row glides left. */
export const NextToken = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const p = fract(t / P);
      const fill = easeOutBack(smoothstep(0.02, 0.42, p), 2.4);
      const sh = easeInOutCubic(smoothstep(0.5, 0.97, p));
      const y = 50 * k;
      const R = w * 0.074;
      // tray
      const th = R * 2 + 8 * k;
      groove(ctx, 12 * k, y - th / 2, 76 * k, th, th / 2, color, 0.1);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(12 * k, y - th / 2, 76 * k, th, th / 2);
      ctx.clip();
      for (let i = 0; i <= 4; i++) {
        const x = X0 + STEP * i - STEP * sh;
        const tint = smoothstep(X0 + STEP, X0 + STEP * 3, x);
        const px = x * k;
        const c = mix(color, accent, tint);
        if (i === 0) {
          const a = 1 - sh;
          sphere(ctx, px, y, R * (1 - 0.5 * sh), c, { a: 0.75 * a, spec: 0.45 });
        } else if (i < 3) {
          sphere(ctx, px, y, R, c, { spec: 0.55 });
        } else {
          // socket (i=3 fills this cycle, i=4 is the next socket arriving)
          const appear = i === 4 ? sh : 1;
          const f = i === 3 ? fill : 0;
          socket(ctx, px, y, R * (0.7 + 0.3 * appear), color, appear * (1 - 0.7 * Math.min(1, f)));
          if (f > 0) {
            glow(ctx, px, y, R * 3, accent, 0.6 * Math.min(1, f) * (1 - sh));
            sphere(ctx, px, y, R * f, mix(c, '#ffffff', 0.15 * (1 - sh)), { spec: 0.7 });
          }
        }
      }
      ctx.restore();
    },
  },
  'NextToken',
);

export const nextTokenMeta: LoaderMeta = {
  id: 'next-token',
  name: 'Next Token',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'In a solid tray, an empty socket springs full with a glossy token, then the row glides left.',
  tags: ['tokens', 'streaming', 'prediction', 'llm'],
  component: NextToken,
};
