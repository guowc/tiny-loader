import { createCanvasLoader, alpha, mix, fract, clamp, easeInOutCubic, type LoaderMeta } from '../../lib';
import { glow } from './_utils';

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
      ctx.lineCap = 'round';
      ctx.lineWidth = 4.2 * u;
      for (let j = 0; j < ROWS; j++)
        for (let i = 0; i < COLS; i++) {
          const a = tilt(fract(t / PERIOD - i * 0.075 - j * 0.05));
          const v = clamp(Math.abs(a) / MAX);
          const bx = ox + i * sx, by = oy + j * sy;
          const tx = bx + Math.sin(a) * L, ty = by - Math.cos(a) * L;
          if (v > 0.2) glow(ctx, tx, ty, 7 * u, accent, 0.45 * v);
          ctx.strokeStyle = v > 0.02 ? mix(color, accent, v, 0.4 + 0.6 * v) : alpha(color, 0.4);
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(tx, ty);
          ctx.stroke();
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
