import { createCanvasLoader, mix, fract, clamp, easeInOutCubic, type LoaderMeta } from '../../lib';
import { glow, tile, contactShadow } from './_utils';

const COLS = 6, ROWS = 4;
const PERIOD = 1.9;
const MAX = (52 * Math.PI) / 180;

/** Tilt for a 0..1 phase: tip over, then swing back upright past zero and settle (a little overshoot). */
const tilt = (q: number) => {
  if (q < 0.24) return MAX * easeInOutCubic(q / 0.24);
  if (q < 0.62) {
    const r = (q - 0.24) / 0.38;
    return MAX * (1 - r) * (1 - r) * Math.cos(r * Math.PI * 1.25);
  }
  return 0;
};

/** Rows of upright bars tip over and spring back like dominoes as a wave runs across the grid. */
export const GridDominoWave = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const sx = 11.5 * u, sy = 19 * u, L = 13 * u;
      const ox = w / 2 - ((COLS - 1) * sx) / 2;
      const oy = h / 2 - ((ROWS - 1) * sy) / 2 + L / 2;
      const BW = 5 * u;
      for (let j = 0; j < ROWS; j++)
        for (let i = 0; i < COLS; i++) {
          const a = tilt(fract(t / PERIOD - i * 0.075 - j * 0.05));
          const v = clamp(Math.abs(a) / MAX);
          const bx = ox + i * sx, by = oy + j * sy;
          const tx = bx + Math.sin(a) * L, ty = by - Math.cos(a) * L;
          if (v > 0.2) glow(ctx, tx, ty, 8 * u, accent, 0.45 * v);
          // shadow cast to the right as it tips
          contactShadow(ctx, bx + Math.sin(a) * L * 0.5, by + 1.6 * u, 3.2 * u + Math.abs(Math.sin(a)) * L * 0.45, 1.3 * u, 0.5);
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(a);
          tile(ctx, 0, -L / 2, BW, L + BW, BW / 2, mix(mix(color, '#000000', 0.3), accent, v), { a: 0.6 + 0.4 * v, shadow: 0, gloss: 0.7 + 0.5 * v });
          ctx.restore();
        }
    },
  },
  'GridDominoWave',
);

export const gridDominoWaveMeta: LoaderMeta = {
  id: 'grid-domino-wave',
  name: 'Domino Wave',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Rows of upright bars tip over and spring back like dominoes as a wave runs across.',
  tags: ['domino', 'bars', 'wave', 'tilt', 'grid'],
  component: GridDominoWave,
};
