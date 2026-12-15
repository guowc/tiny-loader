import { createCanvasLoader, alpha, mix, clamp, fract, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';

const SEG = 6;
const P = 2.4;
const AMAX = (150 * Math.PI) / 180;

/** Damped spring 0 -> 1 with a lively overshoot. */
const spring = (x: number) => 1 - Math.exp(-5.5 * x) * Math.cos(9.5 * x);

/** A line folds up like an accordion, turns a quarter, and springs out straight again. */
export const FoldingLine = createCanvasLoader<{ xs: Float32Array; ys: Float32Array }>(
  {
    init: () => ({ xs: new Float32Array(SEG + 1), ys: new Float32Array(SEG + 1) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cyc = Math.floor(t / P);
      const p = fract(t / P);
      const L = (w * 0.8) / SEG;
      const rot = (cyc + easeInOutCubic(clamp((p - 0.1) / 0.6))) * (Math.PI / 2);
      let x = 0, y = 0, fold = 0;
      s.xs[0] = 0;
      s.ys[0] = 0;
      for (let k = 0; k < SEG; k++) {
        const d = Math.abs(k - (SEG - 1) / 2) * 0.035; // fold from the middle outward
        const f = p < 0.42
          ? easeInOutCubic(clamp((p - 0.04 - d) / 0.3))
          : 1 - spring(clamp((p - 0.44 - d) / 0.5));
        fold += f;
        const dir = rot + (k % 2 ? -1 : 1) * (AMAX * f) / 2;
        x += Math.cos(dir) * L;
        y += Math.sin(dir) * L;
        s.xs[k + 1] = x;
        s.ys[k + 1] = y;
      }
      fold /= SEG;
      let mx = 0, my = 0;
      for (let k = 0; k <= SEG; k++) { mx += s.xs[k]; my += s.ys[k]; }
      mx = w / 2 - mx / (SEG + 1);
      my = h / 2 - my / (SEG + 1);
      const path = () => {
        ctx.beginPath();
        for (let k = 0; k <= SEG; k++) (k ? ctx.lineTo : ctx.moveTo).call(ctx, s.xs[k] + mx, s.ys[k] + my);
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      path();
      ctx.strokeStyle = alpha(accent, 0.18 + 0.3 * fold);
      ctx.lineWidth = w * 0.08;
      ctx.stroke();
      path();
      ctx.strokeStyle = mix(color, accent, 0.5 * fold);
      ctx.lineWidth = Math.max(1.2, w * 0.03);
      ctx.stroke();
      for (let k = 0; k <= SEG; k++) {
        const end = k === 0 || k === SEG;
        ctx.fillStyle = end ? color : mix(color, accent, 0.4 + 0.6 * fold);
        ctx.beginPath();
        ctx.arc(s.xs[k] + mx, s.ys[k] + my, Math.max(1, w * (end ? 0.042 : 0.026)), 0, TAU);
        ctx.fill();
      }
    },
  },
  'FoldingLine',
);

export const foldingLineMeta: LoaderMeta = {
  id: 'folding-line',
  name: 'Folding Line',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A jointed line folds up like an accordion, turns a quarter, and springs out straight.',
  tags: ['fold', 'accordion', 'spring', 'joints', 'line'],
  component: FoldingLine,
};
