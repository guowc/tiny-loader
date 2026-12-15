import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';

const N = 72;
type Seg = { z: number; i: number; k: number };

/** Three thick strands plait over and under each other in an endless travelling braid. */
export const ThreeStrandBraid = createCanvasLoader<{ x: Float32Array; y: Float32Array; z: Float32Array; segs: Seg[] }>(
  {
    init: () => ({
      x: new Float32Array(3 * (N + 1)),
      y: new Float32Array(3 * (N + 1)),
      z: new Float32Array(3 * (N + 1)),
      segs: Array.from({ length: 3 * N }, () => ({ z: 0, i: 0, k: 0 })),
    }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2;
      const half = w * 0.4, A = h * 0.2;
      const k = TAU / (w * 0.78); // one full plait period across the box
      const scroll = t * 2.4;
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j <= N; j++) {
          const u = j / N;
          const x = cx - half + u * half * 2;
          const ph = k * (x - cx) - scroll + (i * TAU) / 3;
          const o = i * (N + 1) + j;
          s.x[o] = x;
          s.y[o] = cy + A * Math.sin(ph);
          s.z[o] = Math.sin(2 * ph); // over/under alternation of a plait
        }
      }
      let n = 0;
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < N; j++) {
          const o = i * (N + 1) + j;
          const sg = s.segs[n++];
          sg.i = i; sg.k = j; sg.z = (s.z[o] + s.z[o + 1]) / 2;
        }
      const order = s.segs.slice().sort((a, b) => a.z - b.z);
      const lw = Math.max(2, w * 0.075);
      ctx.lineCap = 'round';
      // soft glow under the accent strand
      ctx.strokeStyle = alpha(accent, 0.16);
      ctx.lineWidth = lw * 2.4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let j = 0; j <= N; j++) {
        const o = 0 * (N + 1) + j;
        if (j) ctx.lineTo(s.x[o], s.y[o]);
        else ctx.moveTo(s.x[o], s.y[o]);
      }
      ctx.stroke();
      for (const sg of order) {
        const o = sg.i * (N + 1) + sg.k;
        const u = (sg.k + 0.5) / N;
        const edge = Math.min(1, Math.min(u, 1 - u) / 0.14);
        const lit = 0.45 + 0.55 * (0.5 + 0.5 * sg.z); // far side dimmer
        const base = sg.i === 0 ? accent : color;
        ctx.strokeStyle = mix('#000000', base, lit, edge < 1 ? 0.15 + 0.85 * edge : 1);
        ctx.lineWidth = lw * (0.6 + 0.4 * edge) * (0.88 + 0.12 * (0.5 + 0.5 * sg.z));
        ctx.beginPath();
        ctx.moveTo(s.x[o], s.y[o]);
        ctx.lineTo(s.x[o + 1], s.y[o + 1]);
        ctx.stroke();
      }
    },
  },
  'ThreeStrandBraid',
);

export const threeStrandBraidMeta: LoaderMeta = {
  id: 'three-strand-braid',
  name: 'Three-Strand Braid',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three thick strands plait over and under in an endless travelling braid.',
  tags: ['braid', 'plait', 'strands', 'weave', 'over-under'],
  component: ThreeStrandBraid,
};
