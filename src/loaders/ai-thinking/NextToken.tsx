import { createCanvasLoader, alpha, mix, fract, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { dot, easeOutBack, glow } from './_utils';

const P = 1.05;
const STEP = 18;
const X0 = 23;

/** Next-token prediction: an empty slot pops full with a spring, then the whole row glides left to make room. */
export const NextToken = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const p = fract(t / P);
      const fill = easeOutBack(smoothstep(0.02, 0.42, p), 2.4);
      const sh = easeInOutCubic(smoothstep(0.5, 0.97, p));
      const y = 50 * k;
      const R = w * 0.072;
      for (let i = 0; i <= 4; i++) {
        const x = X0 + STEP * i - STEP * sh;
        const tint = smoothstep(X0 + STEP, X0 + STEP * 3, x);
        const px = x * k;
        if (i === 0) {
          dot(ctx, px, y, R * (1 - 0.55 * sh), alpha(color, 0.55 * (1 - sh)));
        } else if (i < 3) {
          dot(ctx, px, y, R, mix(color, accent, tint, 0.55 + 0.45 * tint));
        } else {
          // slot ring (i=3 fills this cycle, i=4 is the next slot arriving)
          const appear = i === 4 ? sh : 1;
          const f = i === 3 ? fill : 0;
          ctx.lineWidth = w * 0.022;
          ctx.strokeStyle = alpha(accent, 0.7 * appear * (1 - Math.min(1, f)));
          ctx.beginPath();
          ctx.arc(px, y, Math.max(0.5, R * (0.6 + 0.4 * appear) - w * 0.011), 0, Math.PI * 2);
          ctx.stroke();
          if (f > 0) {
            glow(ctx, px, y, R * 3, accent, 0.6 * Math.min(1, f) * (1 - sh));
            dot(ctx, px, y, R * f, mix(color, accent, tint, 0.55 + 0.45 * tint));
            dot(ctx, px, y, R * 0.36 * f * (1 - sh), mix(accent, '#ffffff', 0.7));
          }
        }
      }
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
  description: 'An empty slot springs full with the next token, then the row glides left for more.',
  tags: ['tokens', 'streaming', 'prediction', 'llm'],
  component: NextToken,
};
