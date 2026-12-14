import { createCanvasLoader, alpha, mix, easeInOutSine, type LoaderMeta } from '../../lib';

const N = 10;
const GEN = 0.15; // seconds per generation
const GLIDER: [number, number][] = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
const SEEDS: [number, number][] = [[0, 0], [5, 0], [0, 5]];

/** Conway's Life on a 10×10 torus: three gliders drift across and loop perfectly every 40 generations. */
export const LifeGlider = createCanvasLoader<{ gens: Uint8Array[] }>(
  {
    init: () => {
      let g = new Uint8Array(N * N);
      for (const [ox, oy] of SEEDS) for (const [x, y] of GLIDER) g[((y + oy) % N) * N + ((x + ox) % N)] = 1;
      const gens: Uint8Array[] = [g];
      for (let s = 1; s < 4 * N; s++) {
        const n = new Uint8Array(N * N);
        for (let y = 0; y < N; y++)
          for (let x = 0; x < N; x++) {
            let c = 0;
            for (let dy = -1; dy <= 1; dy++)
              for (let dx = -1; dx <= 1; dx++) if (dx || dy) c += g[((y + dy + N) % N) * N + ((x + dx + N) % N)];
            n[y * N + x] = c === 3 || (c === 2 && g[y * N + x]) ? 1 : 0;
          }
        gens.push(n);
        g = n;
      }
      return { gens };
    },
    draw: ({ ctx, t, w, h, color, accent }, { gens }) => {
      const L = gens.length;
      const s = t / GEN;
      const gi = Math.floor(s);
      const e = easeInOutSine(s - gi);
      const prev = gens[(gi - 1 + L * 1000) % L], cur = gens[(gi + L * 1000) % L], next = gens[(gi + 1 + L * 1000) % L];
      const size = w * 0.8;
      const cell = size / N;
      const ox = (w - size) / 2, oy = (h - size) / 2;
      const pad = cell * 0.12;
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const k = y * N + x;
          const on = cur[k] + (next[k] - cur[k]) * e;
          // afterglow of cells that just died
          const ghost = Math.max(prev[k] * (1 - cur[k]) * 0.35 * (1 - e), cur[k] * (1 - next[k]) * 0.35 * e);
          const px = ox + x * cell + cell / 2, py = oy + y * cell + cell / 2;
          if (on < 0.02 && ghost < 0.02) {
            ctx.fillStyle = alpha(color, 0.12);
            ctx.beginPath();
            ctx.arc(px, py, cell * 0.09, 0, Math.PI * 2);
            ctx.fill();
            continue;
          }
          const born = next[k] && !cur[k] ? 1 : 0;
          const v = Math.max(on, ghost);
          const sz = (cell - pad * 2) * (0.45 + 0.55 * v);
          ctx.fillStyle = on >= ghost ? mix(color, accent, 0.25 + 0.6 * born * (1 - e) + 0.15 * (1 - on), 0.25 + 0.75 * on) : alpha(accent, ghost);
          ctx.beginPath();
          ctx.roundRect(px - sz / 2, py - sz / 2, sz, sz, sz * 0.28);
          ctx.fill();
        }
    },
  },
  'LifeGlider',
);

export const lifeGliderMeta: LoaderMeta = {
  id: 'grid-life-glider',
  name: 'Life Glider',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: '2d',
  description: "Conway's Life on a torus: three gliders cross the grid with soft cell fades and loop perfectly.",
  tags: ['game-of-life', 'cellular', 'automata', 'glider', 'grid'],
  component: LifeGlider,
};
