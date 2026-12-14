import { createCanvasLoader, alpha, mix, clamp, easeInOutCubic, fract, type LoaderMeta } from '../../lib';

const N = 3;
const PERIOD = 4.2; // three flips per loop

/** Split-flap board: tiles flip in a diagonal wave, cycling through three faces with a perspective flap. */
export const SplitFlap = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const faces = [alpha(color, 0.16), accent, mix(color, accent, 0.25, 0.9)];
      const size = w * 0.74;
      const gap = size * 0.06;
      const cell = (size - gap * (N - 1)) / N;
      const ox = (w - size) / 2, oy = (h - size) / 2;
      const r = cell * 0.14;
      const seam = Math.max(0.6, cell * 0.035);

      const half = (x: number, y: number, top: boolean, fill: string) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        if (top) ctx.roundRect(x, y, cell, cell / 2 - seam / 2, [r, r, 0, 0]);
        else ctx.roundRect(x, y + cell / 2 + seam / 2, cell, cell / 2 - seam / 2, [0, 0, r, r]);
        ctx.fill();
      };

      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const x = ox + i * (cell + gap), y = oy + j * (cell + gap);
          const q = (t / PERIOD) * 3 - (i + j) * 0.11;
          const n = Math.floor(q);
          const f = easeInOutCubic(clamp(fract(q) / 0.42));
          const A = faces[((n % 3) + 3) % 3], B = faces[(((n + 1) % 3) + 3) % 3];
          // static halves: new top, old bottom (until flap lands)
          half(x, y, true, f > 0 ? B : A);
          half(x, y, false, A);
          if (f <= 0 || f >= 1) {
            if (f >= 1) half(x, y, false, B);
            continue;
          }
          const ang = f * Math.PI; // 0 → π about the horizontal hinge
          const c = Math.cos(ang);
          const hy = y + cell / 2;
          const hh = cell / 2 - seam / 2;
          // perspective: the free edge widens as it swings toward the viewer
          const widen = 1 + 0.16 * Math.sin(ang);
          const ex = (cell * (widen - 1)) / 2;
          const freeY = hy - c * hh;
          const shade = Math.abs(c);
          ctx.beginPath();
          ctx.moveTo(x, hy);
          ctx.lineTo(x + cell, hy);
          ctx.lineTo(x + cell + ex, freeY);
          ctx.lineTo(x - ex, freeY);
          ctx.closePath();
          ctx.fillStyle = ang < Math.PI / 2 ? A : B;
          ctx.fill();
          // darken mid-swing for a lit, physical feel
          ctx.fillStyle = alpha('#000000', 0.45 * (1 - shade));
          ctx.fill();
          ctx.fillStyle = alpha('#ffffff', 0.12 * shade * (ang < Math.PI / 2 ? 1 : 0.4));
          ctx.fill();
        }
    },
  },
  'SplitFlap',
);

export const splitFlapMeta: LoaderMeta = {
  id: 'grid-split-flap',
  name: 'Split Flap',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A 3×3 split-flap board whose tiles flip in a diagonal wave with perspective flaps.',
  tags: ['split-flap', 'flip', 'board', 'tiles', 'retro'],
  component: SplitFlap,
};
