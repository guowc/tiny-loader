import { createCanvasLoader, mix, clamp, type LoaderMeta } from '../../lib';
import { backOut, glow, tile } from './_utils';

const SHAPES = [
  '..X..|.XXX.|XXXXX|.XXX.|..X..', // diamond
  '.X.X.|XXXXX|XXXXX|.XXX.|..X..', // heart
  'XXXXX|X...X|X...X|X...X|XXXXX', // frame
  '..X..|..X..|XX.XX|..X..|..X..', // sparkle
].map((s) => s.split('|').join('').split('').map((c) => (c === 'X' ? 1 : 0)));
const HOLD = 0.55, MORPH = 0.6;
const SEG = HOLD + MORPH;

/** A 5×5 board of glossy pixels morphs between little icons — diamond, heart, frame, sparkle — popping in a ripple from the centre. */
export const GridPixelMorph = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const step = 15 * u, px = 12.4 * u, rr = 3.2 * u;
      const s = t / SEG;
      const k = Math.floor(s);
      const f = (s - k) * SEG; // seconds into this segment
      const A = SHAPES[((k % 4) + 4) % 4], B = SHAPES[(((k + 1) % 4) + 4) % 4];
      const swing = Math.sin(Math.PI * clamp((f - HOLD) / MORPH));
      glow(ctx, w / 2, h / 2, 44 * u, accent, 0.14 + 0.1 * swing);
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 5; i++) {
          const n = j * 5 + i;
          const d = Math.hypot(i - 2, j - 2);
          const e = f < HOLD ? 0 : backOut(clamp((f - HOLD - d * 0.06) / 0.36), 2);
          const v = A[n] + (B[n] - A[n]) * e; // may overshoot slightly → springy
          const on = clamp(v);
          const x = w / 2 + (i - 2) * step, y = h / 2 + (j - 2) * step;
          if (on > 0.3) glow(ctx, x, y, px * 1.1, accent, 0.22 * on);
          const sz = px * (0.34 + 0.66 * v);
          tile(ctx, x, y, sz, sz, rr * (0.6 + 0.4 * on), mix(mix(color, '#000000', 0.5), accent, on), {
            a: 0.35 + 0.65 * on,
            shadow: 0.7 * on,
            gloss: 0.4 + 0.7 * on,
          });
        }
    },
  },
  'GridPixelMorph',
);

export const gridPixelMorphMeta: LoaderMeta = {
  id: 'grid-pixel-morph',
  name: 'Pixel Morph',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A 5×5 board of glossy pixels morphs between little icons in a springy ripple from the centre.',
  tags: ['pixels', 'icon', 'morph', '5x5', 'tiles'],
  component: GridPixelMorph,
};
