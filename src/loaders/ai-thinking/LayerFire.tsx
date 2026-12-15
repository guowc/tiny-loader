import { createCanvasLoader, alpha, mix, fract, smoothstep, easeInOutSine, type LoaderMeta } from '../../lib';
import { dot, glow } from './_utils';

const COLS = [22, 50, 78];
const ROWS = [
  [36, 64],
  [24, 50, 76],
  [36, 64],
];
const P = 1.7;

/** A compact 2-3-2 network fires: an activation wave sends beads across its links, lighting each layer in turn. */
export const LayerFire = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const p = fract(t / P);
      const pos = -0.35 + 3.3 * easeInOutSine(p);
      ctx.lineCap = 'round';
      // links
      ctx.lineWidth = w * 0.016;
      ctx.strokeStyle = alpha(color, 0.16);
      ctx.beginPath();
      for (let c = 0; c < 2; c++)
        for (const ya of ROWS[c])
          for (const yb of ROWS[c + 1]) {
            ctx.moveTo(COLS[c] * k, ya * k);
            ctx.lineTo(COLS[c + 1] * k, yb * k);
          }
      ctx.stroke();
      // beads + lit trails
      for (let c = 0; c < 2; c++) {
        const u = pos - c;
        if (u <= 0 || u >= 1.25) continue;
        const head = Math.min(1, u), tail = Math.max(0, u - 0.45);
        const a = 1 - smoothstep(1, 1.25, u);
        for (const ya of ROWS[c])
          for (const yb of ROWS[c + 1]) {
            const x0 = COLS[c] * k, y0 = ya * k, dx = (COLS[c + 1] - COLS[c]) * k, dy = (yb - ya) * k;
            ctx.strokeStyle = alpha(accent, 0.75 * a);
            ctx.lineWidth = w * 0.02;
            ctx.beginPath();
            ctx.moveTo(x0 + dx * tail, y0 + dy * tail);
            ctx.lineTo(x0 + dx * head, y0 + dy * head);
            ctx.stroke();
            if (u < 1) dot(ctx, x0 + dx * u, y0 + dy * u, w * 0.022, mix(accent, '#ffffff', 0.5, a));
          }
      }
      // nodes
      for (let c = 0; c < 3; c++) {
        const act = smoothstep(c - 0.12, c + 0.02, pos) * (1 - smoothstep(c + 0.1, c + 0.9, pos));
        for (const y of ROWS[c]) {
          const x = COLS[c] * k, yy = y * k;
          const r = w * (0.052 + 0.018 * act);
          glow(ctx, x, yy, r * 2.8, accent, 0.6 * act);
          dot(ctx, x, yy, r, mix(color, accent, act, 0.5 + 0.5 * act));
        }
      }
    },
  },
  'LayerFire',
);

export const layerFireMeta: LoaderMeta = {
  id: 'layer-fire',
  name: 'Layer Fire',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A compact neural net fires an activation wave across its links, layer by layer.',
  tags: ['neural', 'network', 'activation', 'forward-pass'],
  component: LayerFire,
};
