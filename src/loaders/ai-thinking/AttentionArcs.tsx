import { createCanvasLoader, alpha, mix, fract, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { dot, glow } from './_utils';

const SEQ = [0, 1, 2, 3, 4, 3, 2, 1];
const P = 0.95;
const Y = 68;
const X = (j: number) => 18 + 16 * j;

/** A query token hops along a row of five, casting attention arcs whose weight swells and fades with relevance. */
export const AttentionArcs = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const n = Math.floor(t / P), p = fract(t / P);
      const from = SEQ[n % 8], to = SEQ[(n + 1) % 8];
      const e = easeInOutCubic(smoothstep(0.5, 1, p));
      const f = from + (to - from) * e;
      const xf = X(f);
      const hop = Math.sin(Math.PI * e);
      const weights = [0, 1, 2, 3, 4].map((j) => {
        const v = 0.5 + 0.5 * Math.cos(j * 2.3 - f * 1.9 + 0.6);
        return v * v;
      });
      ctx.lineCap = 'round';
      for (let pass = 0; pass < 2; pass++) {
        for (let j = 0; j < 5; j++) {
          const dist = Math.abs(X(j) - xf);
          const vis = smoothstep(3, 14, dist);
          if (vis <= 0) continue;
          const wt = 0.2 + 0.8 * weights[j];
          const h = dist * 0.95 * (1 - 0.18 * hop);
          ctx.beginPath();
          ctx.moveTo(xf * k, Y * k);
          ctx.quadraticCurveTo(((xf + X(j)) / 2) * k, (Y - h) * k, X(j) * k, Y * k);
          if (pass === 0) {
            ctx.strokeStyle = alpha(accent, 0.22 * wt * vis);
            ctx.lineWidth = w * (0.02 + 0.06 * wt);
          } else {
            ctx.strokeStyle = mix(color, accent, wt, (0.18 + 0.75 * wt) * vis);
            ctx.lineWidth = w * (0.01 + 0.022 * wt);
          }
          ctx.stroke();
        }
      }
      // tokens
      for (let j = 0; j < 5; j++) {
        const wt = weights[j];
        const near = 1 - smoothstep(0, 1, Math.abs(j - f));
        dot(ctx, X(j) * k, Y * k, w * (0.036 + 0.016 * wt), mix(color, accent, 0.35 * wt, 0.45 + 0.45 * wt + 0.1 * near));
      }
      // query token (hero)
      const qy = Y - 4 * hop;
      glow(ctx, xf * k, qy * k, w * 0.14, accent, 0.6);
      dot(ctx, xf * k, qy * k, w * 0.058, accent);
      dot(ctx, xf * k, qy * k, w * 0.024, mix(accent, '#ffffff', 0.7));
    },
  },
  'AttentionArcs',
);

export const attentionArcsMeta: LoaderMeta = {
  id: 'attention-arcs',
  name: 'Attention Arcs',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A query token hops along a row, casting attention arcs that swell with relevance.',
  tags: ['attention', 'transformer', 'arcs', 'tokens'],
  component: AttentionArcs,
};
