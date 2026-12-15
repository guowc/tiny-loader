import { createCanvasLoader, mix, TAU, type LoaderMeta } from '../../lib';
import { glow } from './_utils';

const N = 6;
const PERIOD = 1.7;

/** A 6×6 dot field rides an ocean swell: each dot circles in place, so a crest rolls across with light on its peak. */
export const GridDotSwell = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const step = 13 * u;
      const ox = w / 2 - ((N - 1) * step) / 2, oy = h / 2 - ((N - 1) * step) / 2;
      const amp = 4.2 * u;
      const r0 = 3.1 * u;
      // glows first so they sit under every dot
      const pts: [number, number, number][] = [];
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const ph = (t / PERIOD) * TAU - i * 0.78 - j * 0.32;
          // particle orbit of a water wave: up at the crest, forward on top
          const x = ox + i * step + Math.cos(ph) * amp * 0.45;
          const y = oy + j * step - Math.sin(ph) * amp;
          const v = ((1 + Math.sin(ph)) / 2) ** 3; // 1 at the crest
          pts.push([x, y, v]);
          if (v > 0.3) glow(ctx, x, y, r0 * 3.6, accent, 0.4 * (v - 0.3));
        }
      for (const [x, y, v] of pts) {
        ctx.fillStyle = mix(color, accent, v * 0.9, 0.3 + 0.7 * v);
        ctx.beginPath();
        ctx.arc(x, y, r0 * (0.72 + 0.55 * v), 0, TAU);
        ctx.fill();
      }
    },
  },
  'GridDotSwell',
);

export const gridDotSwellMeta: LoaderMeta = {
  id: 'grid-dot-swell',
  name: 'Dot Swell',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Each dot of a 6×6 field circles in place so a glowing crest rolls across like an ocean swell.',
  tags: ['grid', 'dots', 'wave', 'swell', 'orbit'],
  component: GridDotSwell,
};
