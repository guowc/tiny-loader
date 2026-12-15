import { createCanvasLoader, mix, fract, clamp, easeInOutSine, smoothstep, type LoaderMeta } from '../../lib';
import { dot, glow } from './_utils';

const D = 6;
const SPREAD = 0.42;
const RATIO = 0.72;
const P = 5.2;

/** A recursive binary tree grows level by level, sways in a travelling breeze, blossoms, then draws back in. */
export const FractalTree = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const p = fract(t / P);
      // grow 0-0.42, hold 0.42-0.78, retract 0.78-1 (never fully, the trunk stays)
      const G =
        p < 0.42 ? easeInOutSine(p / 0.42) : p < 0.78 ? 1 : 1 - easeInOutSine((p - 0.78) / 0.22);
      const grow = 0.34 + 0.66 * G;
      const bloom = smoothstep(0.85, 1, grow);
      glow(ctx, 50 * k, 48 * k, w * 0.42, accent, 0.18 + 0.14 * bloom);
      ctx.lineCap = 'round';
      const branch = (x: number, y: number, ang: number, len: number, l: number) => {
        const g = clamp(grow * D - l);
        if (g <= 0) return;
        const sway = 0.07 * l * Math.sin(t * 1.7 - l * 0.6);
        const a = ang + sway;
        const L = len * easeInOutSine(g);
        const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
        ctx.strokeStyle = mix(color, accent, l / (D - 1));
        ctx.lineWidth = Math.max(0.8, w * 0.036 * Math.pow(0.74, l));
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        if (l === D - 1) {
          if (bloom > 0.01) {
            glow(ctx, x2, y2, w * 0.05 * bloom, accent, 0.6);
            dot(ctx, x2, y2, w * 0.016 * bloom, mix(accent, '#ffffff', 0.4));
          }
          return;
        }
        branch(x2, y2, a - SPREAD, len * RATIO, l + 1);
        branch(x2, y2, a + SPREAD, len * RATIO, l + 1);
      };
      branch(50 * k, 90 * k, -Math.PI / 2, 22 * k, 0);
    },
  },
  'FractalTree',
);

export const fractalTreeMeta: LoaderMeta = {
  id: 'fractal-tree',
  name: 'Fractal Tree',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A recursive tree grows level by level, sways in a breeze, blossoms and draws back in.',
  tags: ['fractal', 'tree', 'recursion', 'growth'],
  component: FractalTree,
};
