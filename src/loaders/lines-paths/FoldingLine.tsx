import { createCanvasLoader, clamp, fract, easeInOutCubic, type LoaderMeta } from '../../lib';
import { drawBall, drawTube, makeTube, palette, type Tube } from './_utils';

const SEG = 5;
const P = 2.4;
const AMAX = (118 * Math.PI) / 180;

/** Damped spring 0 -> 1 with a lively overshoot. */
const spring = (x: number) => 1 - Math.exp(-5.5 * x) * Math.cos(9.5 * x);

/** A glossy jointed rod folds up like a folding ruler, turns a quarter, and springs out straight again. */
export const FoldingLine = createCanvasLoader<{ xs: Float32Array; ys: Float32Array; bars: Tube[] }>(
  {
    init: () => ({ xs: new Float32Array(SEG + 1), ys: new Float32Array(SEG + 1), bars: Array.from({ length: SEG }, () => makeTube(2)) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const pal = palette(color, accent);
      const cyc = Math.floor(t / P);
      const p = fract(t / P);
      const L = (w * 0.72) / SEG;
      const rot = (cyc + easeInOutCubic(clamp((p - 0.1) / 0.6))) * (Math.PI / 2);
      let x = 0, y = 0, fold = 0;
      s.xs[0] = 0;
      s.ys[0] = 0;
      for (let k = 0; k < SEG; k++) {
        const d = Math.abs(k - (SEG - 1) / 2) * 0.035;
        const f = p < 0.42 ? easeInOutCubic(clamp((p - 0.04 - d) / 0.3)) : 1 - spring(clamp((p - 0.44 - d) / 0.5));
        fold += f;
        const dir = rot + ((k % 2 ? -1 : 1) * (AMAX * f)) / 2;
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
      const W = w * 0.085;
      for (let k = 0; k < SEG; k++) {
        const tb = s.bars[k];
        tb.xs[0] = s.xs[k] + mx; tb.ys[0] = s.ys[k] + my;
        tb.xs[1] = s.xs[k + 1] + mx; tb.ys[1] = s.ys[k + 1] + my;
        tb.ws[0] = tb.ws[1] = W;
        tb.n = 2;
        drawTube(ctx, tb, w, h, pal, { shadow: w * 0.07, shadowAlpha: 0.22, glow: 0.2 + 0.5 * fold, spec: 0.55 });
      }
      // hinge pins
      for (let k = 0; k <= SEG; k++) {
        const end = k === 0 || k === SEG;
        drawBall(ctx, s.xs[k] + mx, s.ys[k] + my, w * (end ? 0.05 : 0.03), pal, { glow: end ? 0 : 0.3 * fold });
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
  description: 'A glossy jointed rod folds up like a folding ruler, turns a quarter, and springs out straight.',
  tags: ['fold', 'accordion', 'spring', 'joints', 'ruler'],
  component: FoldingLine,
};
