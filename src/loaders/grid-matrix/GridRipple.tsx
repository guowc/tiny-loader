import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';

/** A 5×5 dot field where rings ripple out from the center, lifting and brightening each dot they pass. */
export const GridRipple = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2;
      const step = w * 0.17;
      const r0 = w * 0.032;
      for (let j = -2; j <= 2; j++)
        for (let i = -2; i <= 2; i++) {
          const d = Math.hypot(i, j);
          const ph = t * 0.85 - d * 0.32;
          const c = 0.5 + 0.5 * Math.cos(ph * TAU);
          const v = c ** 4;
          // dots are nudged outward by the passing crest
          const push = d > 0 ? (v * w * 0.018) / d : 0;
          const x = cx + i * step + i * push, y = cy + j * step + j * push;
          const r = r0 * (0.75 + 0.85 * v);
          if (v > 0.25) {
            const gr = r * 3.2;
            const g = ctx.createRadialGradient(x, y, 0, x, y, gr);
            g.addColorStop(0, alpha(accent, 0.45 * (v - 0.25)));
            g.addColorStop(1, alpha(accent, 0));
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, gr, 0, TAU);
            ctx.fill();
          }
          ctx.fillStyle = mix(color, accent, v * 0.9, 0.28 + 0.72 * v);
          ctx.beginPath();
          ctx.arc(x, y, r, 0, TAU);
          ctx.fill();
        }
    },
  },
  'GridRipple',
);

export const gridRippleMeta: LoaderMeta = {
  id: 'grid-ripple',
  name: 'Grid Ripple',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Rings ripple out from the center of a 5×5 dot field, lifting and brightening each dot they pass.',
  tags: ['grid', 'ripple', 'dots', 'radial', '5x5'],
  component: GridRipple,
};
