import { createCanvasLoader, alpha, mix, clamp, smoothstep, easeInOutCubic, easeOutCubic, TAU, type LoaderMeta } from '../../lib';
import { glow } from './_utils';

const N = 5;
const C = 2.3;
const GAPS = [1, 3, 0, 2];

/** Falling-block puzzle: two rows rise with a gap, a 2×2 block drops into it, the rows flash and clear. */
export const GridBlockDrop = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const step = 15 * u, cell = 12.6 * u, rr = 3 * u;
      const ox = w / 2 - ((N - 1) * step) / 2, oy = h / 2 - ((N - 1) * step) / 2;
      const k = Math.floor(t / C);
      const q = t - k * C;
      const gap = GAPS[((k % 4) + 4) % 4];
      // timeline
      const rise = easeOutCubic(clamp(q / 0.4));
      const fq = clamp((q - 0.42) / 0.42);
      const pieceRow = -2 + 5 * fq * fq; // gravity: top row of the piece, lands on row 3
      const landed = q >= 0.84;
      const lt = q - 0.84;
      const thud = landed ? Math.sin(lt * TAU * 2.4) * Math.exp(-lt * 9) * 2.2 * u : 0;
      const flash = smoothstep(1.06, 1.22, q) * (1 - smoothstep(1.3, 1.5, q));
      const lit = smoothstep(1.06, 1.22, q);
      // ghost grid
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          ctx.fillStyle = alpha(color, 0.12);
          ctx.beginPath();
          ctx.arc(ox + i * step, oy + j * step, 1.7 * u, 0, TAU);
          ctx.fill();
        }
      if (flash > 0.01) glow(ctx, w / 2, oy + 3.5 * step, 40 * u, accent, 0.4 * flash);
      const block = (i: number, rowF: number, fill: string, scale = 1) => {
        if (scale <= 0.01) return;
        const x = ox + i * step, y = oy + rowF * step + thud;
        const s = cell * scale;
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(x - s / 2, y - s / 2, s, s, rr * scale);
        ctx.fill();
      };
      for (const r of [3, 4]) {
        for (let i = 0; i < N; i++) {
          const isGap = i === gap || i === gap + 1;
          // clear: cells pop away from the centre outwards
          const cl = easeInOutCubic(clamp((q - 1.34 - Math.abs(i - 2) * 0.06 - (4 - r) * 0.03) / 0.26));
          const sc = 1 + 0.15 * Math.sin(Math.PI * clamp(cl * 1.6)) - cl * 1.15;
          if (isGap) {
            if (q < 0.42 || !landed) continue;
            block(i, r, mix(accent, '#ffffff', 0.5 * flash, 0.95), Math.max(0, sc));
          } else {
            const a = rise * (1 - cl);
            block(i, r + (1 - rise) * 2, mix(color, accent, lit * 0.7, (0.5 + 0.45 * flash) * a + 0.0001), Math.max(0, sc));
          }
        }
      }
      // the falling piece
      if (q >= 0.42 && !landed) {
        const a = smoothstep(0, 0.3, fq);
        glow(ctx, ox + (gap + 0.5) * step, oy + (pieceRow + 0.5) * step, 18 * u, accent, 0.45 * a);
        for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]])
          if (pieceRow + dj > -0.6) block(gap + di, pieceRow + dj, alpha(accent, a * clamp(pieceRow + dj + 0.6)));
      }
    },
  },
  'GridBlockDrop',
);

export const gridBlockDropMeta: LoaderMeta = {
  id: 'grid-block-drop',
  name: 'Block Drop',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Two rows rise with a gap, a 2×2 block drops into it, and the full rows flash and clear.',
  tags: ['blocks', 'puzzle', 'falling', 'clear', 'retro'],
  component: GridBlockDrop,
};
