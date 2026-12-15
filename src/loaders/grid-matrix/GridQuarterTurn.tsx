import { createCanvasLoader, alpha, mix, clamp, TAU, type LoaderMeta } from '../../lib';
import { backOut, glow } from './_utils';

const BEAT = 1.5;
const LAG = 0.14;

/** A 5×5 lattice turns a quarter at a time: the inner ring leads, the outer ring lags, so an accent spoke bends and snaps straight. */
export const GridQuarterTurn = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const cx = w / 2, cy = h / 2;
      const step = 14 * u;
      const s = t / BEAT;
      const k = Math.floor(s), f = s - k;
      const lift = 1 + 0.07 * Math.sin(Math.PI * clamp(f / 0.75));
      glow(ctx, cx, cy, 40 * u, accent, 0.1 + 0.1 * Math.sin(Math.PI * clamp(f / 0.75)));
      const r0 = 3.3 * u;
      const spoke: [number, number][] = [];
      for (let j = -2; j <= 2; j++)
        for (let i = -2; i <= 2; i++) {
          const ring = Math.max(Math.abs(i), Math.abs(j));
          const e = backOut(clamp((f - ring * LAG) / 0.5), 1.8);
          const a = ((k + e) * Math.PI) / 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const gx = i * step * lift, gy = j * step * lift;
          const x = cx + gx * ca - gy * sa, y = cy + gx * sa + gy * ca;
          const isSpoke = i === j && i >= 0;
          if (isSpoke) {
            spoke.push([x, y]);
            continue;
          }
          const moving = Math.sin(Math.PI * clamp((f - ring * LAG) / 0.5));
          ctx.fillStyle = alpha(color, 0.38 + 0.3 * moving);
          ctx.beginPath();
          ctx.arc(x, y, r0 * (ring === 0 ? 1.2 : 1), 0, TAU);
          ctx.fill();
        }
      // accent spoke: centre → corner, drawn as a soft connecting stroke plus bright dots
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.4 * u;
      ctx.strokeStyle = alpha(accent, 0.45);
      ctx.beginPath();
      spoke.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
      spoke.forEach(([x, y], n) => {
        glow(ctx, x, y, 9 * u, accent, 0.4);
        ctx.fillStyle = mix(accent, '#ffffff', n === 0 ? 0.35 : 0.1);
        ctx.beginPath();
        ctx.arc(x, y, r0 * (n === 0 ? 1.35 : 1.15), 0, TAU);
        ctx.fill();
      });
    },
  },
  'GridQuarterTurn',
);

export const gridQuarterTurnMeta: LoaderMeta = {
  id: 'grid-quarter-turn',
  name: 'Quarter Turn',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A 5×5 lattice turns a quarter at a time, inner ring leading, so an accent spoke bends and snaps straight.',
  tags: ['grid', 'rotate', 'lattice', 'spring', 'spoke'],
  component: GridQuarterTurn,
};
