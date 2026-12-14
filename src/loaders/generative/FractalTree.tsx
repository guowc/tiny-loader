import { createCanvasLoader, alpha, clamp, easeInOutCubic, easeOutCubic, fract, TAU, type LoaderMeta } from '../../lib';

const D = 8; // branching depth

/** A recursive tree grows branch by branch, sways in a breeze, then retracts to a seed and regrows. */
export const FractalTree = createCanvasLoader<{ jit: Float32Array }>(
  {
    seed: 5,
    init: ({ rand }) => {
      const jit = new Float32Array(1 << (D + 2));
      for (let i = 0; i < jit.length; i++) jit[i] = rand() * 2 - 1;
      return { jit };
    },
    draw: ({ ctx, t, w, h, color, accent }, st) => {
      const p = fract(t / 6.5);
      const g = p < 0.42 ? easeInOutCubic(p / 0.42) : p < 0.72 ? 1 : 1 - easeInOutCubic((p - 0.72) / 0.28);
      const grow = g * (D + 1.2);
      const levels: Path2D[] = Array.from({ length: D + 1 }, () => new Path2D());
      const leaves = new Path2D();
      const leafR = w * 0.009;
      let leafAlpha = 0;
      const rec = (x: number, y: number, ang: number, len: number, d: number, node: number) => {
        const k = clamp(grow - d);
        if (k <= 0) return;
        const e = easeOutCubic(k);
        const sway = Math.sin(t * 1.3 + d * 0.55 + st.jit[node] * 0.8) * 0.028 * d;
        const a = ang + sway;
        const x2 = x + Math.cos(a) * len * e, y2 = y + Math.sin(a) * len * e;
        levels[d].moveTo(x, y);
        levels[d].lineTo(x2, y2);
        if (d === D) {
          leaves.moveTo(x2 + leafR * e, y2);
          leaves.arc(x2, y2, leafR * e, 0, TAU);
          leafAlpha = e;
          return;
        }
        const spread = 0.46 + 0.1 * st.jit[node * 2];
        const lk = 0.72 + 0.05 * st.jit[node * 2 + 1];
        rec(x2, y2, a - spread, len * lk, d + 1, node * 2);
        rec(x2, y2, a + spread * (0.9 + 0.15 * st.jit[node + 3]), len * lk, d + 1, node * 2 + 1);
      };
      rec(w / 2, h * 0.88, -Math.PI / 2, h * 0.22, 0, 1);
      ctx.lineCap = 'round';
      for (let d = 0; d <= D; d++) {
        ctx.strokeStyle = alpha(color, 0.95 - d * 0.07);
        ctx.lineWidth = Math.max(0.6, w * 0.032 * Math.pow(0.7, d));
        ctx.stroke(levels[d]);
      }
      ctx.fillStyle = alpha(accent, 0.9 * leafAlpha);
      ctx.fill(leaves);
      // ground glow
      const gg = ctx.createRadialGradient(w / 2, h * 0.88, 0, w / 2, h * 0.88, w * 0.2);
      gg.addColorStop(0, alpha(accent, 0.25));
      gg.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = gg;
      ctx.fillRect(0, h * 0.7, w, h * 0.3);
    },
  },
  'FractalTree',
);

export const fractalTreeMeta: LoaderMeta = {
  id: 'fractal-tree',
  name: 'Fractal Tree',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A recursive tree grows branch by branch, sways, then retracts and regrows.',
  tags: ['fractal', 'tree', 'recursive', 'growth'],
  component: FractalTree,
};
