import { createCanvasLoader, mix, fract, smoothstep, TAU, type LoaderMeta } from '../../lib';
import { cmul, cpolar, glow, type C } from './_utils';

const SIDES = 5;
const F = 0.14; // each pentagon's corners sit this far along the previous one's edges
const V0 = cpolar(1, -Math.PI / 2);
const V1 = cpolar(1, -Math.PI / 2 + TAU / SIDES);
const NEXT: C = [V0[0] + (V1[0] - V0[0]) * F, V0[1] + (V1[1] - V0[1]) * F];
const SCALE = Math.hypot(NEXT[0], NEXT[1]);
const TWIST = Math.atan2(NEXT[1], NEXT[0]) + Math.PI / 2;
const P = 1.6;
const LEVELS = 9;

/** Nine nested pentagons, each chasing the corners of the last, zoom outward in an endless whirl. */
export const PursuitWhirl = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2 + w * 0.02;
      const u = fract(t / P);
      const R = w * 0.4;
      glow(ctx, cx, cy, w * 0.26, accent, 0.45);
      ctx.lineJoin = 'round';
      for (let n = 0; n <= LEVELS; n++) {
        const d = n - u; // -1..LEVELS
        const vis = smoothstep(-1, -0.1, d) * (1 - smoothstep(LEVELS - 1.6, LEVELS - 0.2, d));
        if (vis < 0.01) continue;
        const m = cpolar(Math.pow(SCALE, d) * R, d * TWIST + t * 0.15);
        ctx.beginPath();
        for (let i = 0; i < SIDES; i++) {
          const [x, y] = cmul(m, cpolar(1, -Math.PI / 2 + (i * TAU) / SIDES));
          if (i) ctx.lineTo(cx + x, cy + y);
          else ctx.moveTo(cx + x, cy + y);
        }
        ctx.closePath();
        const q = Math.max(0, d) / (LEVELS - 1);
        ctx.lineWidth = Math.max(1, w * (0.03 - 0.008 * q));
        ctx.strokeStyle = mix(color, accent, q, (0.35 + 0.65 * q) * vis);
        ctx.stroke();
      }
    },
  },
  'PursuitWhirl',
);

export const pursuitWhirlMeta: LoaderMeta = {
  id: 'pursuit-whirl',
  name: 'Pursuit Whirl',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Nine nested pentagons, each chasing the corners of the last, whirl outward in a seamless zoom.',
  tags: ['pursuit curve', 'pentagon', 'nested', 'whirl'],
  component: PursuitWhirl,
};
