import { createCanvasLoader, alpha, mix, fract, clamp, lerp, TAU, easeInOutCubic, type LoaderMeta } from '../../lib';
import { easeOutBack, glow, tracePoly } from './_utils';

const SEG = 144;
const N1 = 2.2, N2 = 5, N3 = 5;

/** Gielis superformula radius table for symmetry m, normalised to max 1. */
const shape = (m: number) => {
  const r = new Float32Array(SEG);
  let mx = 0;
  for (let i = 0; i < SEG; i++) {
    const th = (i / SEG) * TAU;
    const v = Math.pow(Math.pow(Math.abs(Math.cos((m * th) / 4)), N2) + Math.pow(Math.abs(Math.sin((m * th) / 4)), N3), -1 / N1);
    r[i] = v;
    mx = Math.max(mx, v);
  }
  for (let i = 0; i < SEG; i++) r[i] /= mx;
  return r;
};
const SHAPES = [3, 4, 5, 6].map(shape);
const SCHED = [0, 1, 2, 3, 2, 1, 0];
const STEP = 0.8;

/** A bold superformula shape morphs from three to six lobes and back, with a counter-rotating inner echo. */
export const SuperformulaMorph = createCanvasLoader<{ buf: Float32Array; r: Float32Array }>(
  {
    init: () => ({ buf: new Float32Array(SEG * 2), r: new Float32Array(SEG) }),
    draw: ({ ctx, t, w, color, accent }, s) => {
      const cx = w / 2, cy = w / 2;
      const n = SCHED.length - 1;
      const st = fract(t / (STEP * n)) * n;
      const i = Math.floor(st);
      const e = easeOutBack(clamp((st - i) / 0.7), 1.2);
      const a = SHAPES[SCHED[i]], b = SHAPES[SCHED[i + 1]];
      for (let j = 0; j < SEG; j++) s.r[j] = lerp(a[j], b[j], e);
      // each morph step also turns the shape by an eased eighth turn
      const turn = (Math.floor(t / STEP) + easeInOutCubic(clamp(fract(t / STEP) / 0.7))) * (TAU / 8);
      const ring = (R: number, rot: number) => {
        for (let j = 0; j < SEG; j++) {
          const th = (j / SEG) * TAU + rot;
          s.buf[j * 2] = cx + Math.cos(th) * s.r[j] * R;
          s.buf[j * 2 + 1] = cy + Math.sin(th) * s.r[j] * R;
        }
        tracePoly(ctx, s.buf, SEG, true);
      };
      glow(ctx, cx, cy, w * 0.44, accent, 0.2);
      ctx.lineJoin = 'round';
      // outer
      ring(w * 0.38, -Math.PI / 2 + turn);
      ctx.fillStyle = alpha(accent, 0.1);
      ctx.fill();
      ctx.lineWidth = w * 0.075;
      ctx.strokeStyle = alpha(accent, 0.12);
      ctx.stroke();
      ctx.lineWidth = Math.max(1.2, w * 0.032);
      ctx.strokeStyle = color;
      ctx.stroke();
      // inner counter-rotating echo
      ring(w * 0.18, -Math.PI / 2 - turn * 1.5);
      ctx.fillStyle = alpha(accent, 0.22);
      ctx.fill();
      ctx.lineWidth = Math.max(1, w * 0.026);
      ctx.strokeStyle = mix(accent, '#ffffff', 0.2);
      ctx.stroke();
    },
  },
  'SuperformulaMorph',
);

export const superformulaMorphMeta: LoaderMeta = {
  id: 'superformula-morph',
  name: 'Superformula Morph',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A bold superformula shape springs from three to six lobes and back around a counter-rotating echo.',
  tags: ['superformula', 'gielis', 'morph', 'symmetry'],
  component: SuperformulaMorph,
};
