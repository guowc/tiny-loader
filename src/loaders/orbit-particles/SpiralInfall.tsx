import { createCanvasLoader, alpha, mix, smoothstep, TAU, type LoaderMeta } from '../../lib';
import { disc, glow, trail } from './_utils';

const P = 2.4; // time for one body to fall from the rim to the core
const N = 4;

/** Four bodies spiral inward on decaying orbits, speeding up like water down a drain, and the core gulps each one. */
export const SpiralInfall = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R0 = w * 0.4;
      const state = (tt: number, i: number) => {
        const u0 = tt / P + i / N;
        const u = u0 - Math.floor(u0);
        const r = R0 * Math.pow(1 - u, 0.75);
        // angular speed grows as the orbit tightens (~r^-1.5): angle = integral, closed form below
        const ang = i * (TAU / N) + Math.floor(u0) * 0.9 + 2.6 * (1 / Math.pow(1 - u * 0.93, 0.9) - 1) + u * 1.2;
        return { u, x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r };
      };
      let gulp = 0;
      for (let i = 0; i < N; i++) {
        const s = state(t, i);
        gulp = Math.max(gulp, smoothstep(0.82, 1, s.u));
        const vis = smoothstep(0, 0.18, s.u) * (1 - smoothstep(0.9, 1, s.u));
        if (vis < 0.01) continue;
        const pos = (tt: number): [number, number] => {
          const q = state(tt, i);
          return q.u > s.u ? [s.x, s.y] : [q.x, q.y];
        };
        const size = w * (0.044 - 0.014 * s.u);
        trail(ctx, pos, t, 0.3, size * 1.8, mix(color, accent, 0.3 + 0.6 * s.u), color, 24, 0.75 * vis);
        glow(ctx, s.x, s.y, size * 3, accent, 0.35 * vis);
        disc(ctx, s.x, s.y, size, mix(color, '#ffffff', 0.4, vis));
      }
      // faint rim where bodies are born
      ctx.strokeStyle = alpha(color, 0.07);
      ctx.lineWidth = w * 0.012;
      ctx.beginPath();
      ctx.arc(cx, cy, R0, 0, TAU);
      ctx.stroke();
      // the core swells as it swallows
      const pulse = Math.sin(Math.PI * gulp);
      glow(ctx, cx, cy, w * (0.16 + 0.08 * pulse), accent, 0.5 + 0.35 * pulse);
      disc(ctx, cx, cy, w * (0.058 + 0.018 * pulse), mix(accent, '#ffffff', 0.3 + 0.4 * pulse));
    },
  },
  'SpiralInfall',
);

export const spiralInfallMeta: LoaderMeta = {
  id: 'orbit-spiral-infall',
  name: 'Spiral Infall',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Four bodies spiral inward on decaying orbits, speeding up until the core gulps each one.',
  tags: ['spiral', 'infall', 'vortex', 'drain', 'gravity'],
  component: SpiralInfall,
};
