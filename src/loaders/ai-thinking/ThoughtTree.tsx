import { createCanvasLoader, alpha, mix, fract, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { bump, dot, glow } from './_utils';

const N = [
  [50, 20],
  [30, 48],
  [70, 48],
  [19, 78],
  [41, 78],
  [59, 78],
  [81, 78],
];
const EDGES = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [2, 6],
];
const LEAVES = [4, 6, 3, 5];
const P = 1.9;

/** A reasoning bead picks a route down a small decision tree, lighting its path and landing with a ripple. */
export const ThoughtTree = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const cyc = Math.floor(t / P), p = fract(t / P);
      const leaf = LEAVES[((cyc % 4) + 4) % 4];
      const path = [0, leaf <= 4 ? 1 : 2, leaf];
      const d = 2 * easeInOutCubic(smoothstep(0.02, 0.58, p));
      const fade = 1 - smoothstep(0.72, 1, p);
      const at = (s: number) => {
        const i = Math.min(1, Math.floor(s));
        const u = s - i;
        const a = N[path[i]], b = N[path[i + 1]];
        return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // base edges
      ctx.lineWidth = w * 0.022;
      ctx.strokeStyle = alpha(color, 0.18);
      ctx.beginPath();
      for (const [a, b] of EDGES) {
        ctx.moveTo(N[a][0] * k, N[a][1] * k);
        ctx.lineTo(N[b][0] * k, N[b][1] * k);
      }
      ctx.stroke();
      // lit path (glow + crisp)
      const litPath = () => {
        ctx.beginPath();
        ctx.moveTo(N[0][0] * k, N[0][1] * k);
        const steps = 12;
        for (let i = 1; i <= steps; i++) {
          const [x, y] = at((d * i) / steps);
          ctx.lineTo(x * k, y * k);
        }
      };
      if (d > 0.001) {
        ctx.strokeStyle = alpha(accent, 0.3 * fade);
        ctx.lineWidth = w * 0.07;
        litPath();
        ctx.stroke();
        ctx.strokeStyle = alpha(mix(accent, color, 0.25), 0.95 * fade);
        ctx.lineWidth = w * 0.028;
        litPath();
        ctx.stroke();
      }
      // landing ripple
      const lp = smoothstep(0.58, 0.95, p);
      if (lp > 0 && lp < 1) {
        const [lx, ly] = N[leaf];
        ctx.strokeStyle = alpha(accent, 0.7 * (1 - lp));
        ctx.lineWidth = w * 0.018;
        ctx.beginPath();
        ctx.arc(lx * k, ly * k, w * (0.05 + 0.1 * lp), 0, Math.PI * 2);
        ctx.stroke();
      }
      // nodes
      N.forEach(([x, y], i) => {
        const j = path.indexOf(i);
        const lit = j < 0 ? 0 : smoothstep(j - 0.2, j, d) * fade;
        const pop = i === leaf ? bump(p - 0.66, 0.16) : 0;
        const r = w * ((i === 0 ? 0.055 : 0.045) + 0.022 * pop);
        glow(ctx, x * k, y * k, r * 2.6, accent, 0.55 * lit);
        dot(ctx, x * k, y * k, r, mix(color, accent, lit, 0.45 + 0.55 * Math.max(lit, i === 0 ? 0.6 : 0)));
      });
      // travelling bead
      if (p < 0.62) {
        const [bx, by] = at(d);
        glow(ctx, bx * k, by * k, w * 0.1, accent, 0.6);
        dot(ctx, bx * k, by * k, w * 0.03, mix(accent, '#ffffff', 0.55));
      }
    },
  },
  'ThoughtTree',
);

export const thoughtTreeMeta: LoaderMeta = {
  id: 'thought-tree',
  name: 'Thought Tree',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A reasoning bead picks a route down a small decision tree and lands with a ripple.',
  tags: ['reasoning', 'tree', 'chain-of-thought', 'path'],
  component: ThoughtTree,
};
