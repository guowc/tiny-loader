import { createCanvasLoader, alpha, clamp, easeInOutCubic, easeInOutQuint, fract, TAU, type LoaderMeta } from '../../lib';
import { LX, LY, glow, shade, tint } from './_material';

const P = 1.5, MIN = 0.06, A = 0.5;
// rounded square in a 100 box: sides 13..87, corner radius 23; path starts at top-centre, clockwise
const S0 = 13, S1 = 87, CR = 23, ST = S1 - S0 - 2 * CR, QA = (Math.PI / 2) * CR;
const SEG = [ST / 2, QA, ST, QA, ST, QA, ST, QA, ST / 2];
const TOTAL = SEG.reduce((a, b) => a + b, 0);
function pt(s: number): [number, number] {
  let d = fract(s) * TOTAL;
  const corners: [number, number, number][] = [[S1 - CR, S0 + CR, -Math.PI / 2], [S1 - CR, S1 - CR, 0], [S0 + CR, S1 - CR, Math.PI / 2], [S0 + CR, S0 + CR, Math.PI]];
  const dirs: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const starts: [number, number][] = [[50, S0], [S1, S0 + CR], [S1 - CR, S1], [S0, S1 - CR], [S0 + CR, S0]];
  for (let i = 0; i < SEG.length; i++) {
    if (d <= SEG[i] || i === SEG.length - 1) {
      if (i % 2 === 0) {
        const side = i / 2;
        const [x, y] = starts[side], [dx, dy] = dirs[side % 4];
        return [x + dx * d, y + dy * d];
      }
      const [ccx, ccy, a0] = corners[(i - 1) / 2];
      const a = a0 + d / CR;
      return [ccx + Math.cos(a) * CR, ccy + Math.sin(a) * CR];
    }
    d -= SEG[i];
  }
  return [50, S0];
}

/** A glossy stretch-and-snap stroke laps a rounded-square groove, whipping through each corner. */
export const SquircleTrace = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const sc = w / 100, lw = 10 * sc, cx = w / 2, cy = w / 2;
      const k = Math.floor(t / P), p = fract(t / P);
      const head = easeInOutQuint(clamp(p / 0.62));
      const tail = easeInOutCubic(clamp((p - 0.36) / 0.64));
      const st = (k + tail) * A;
      const len = MIN + (head - tail) * A;
      const path = (s0: number, s1: number, ox = 0, oy = 0) => {
        const n = Math.max(2, Math.ceil((s1 - s0) * 120));
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const [x, y] = pt(s0 + ((s1 - s0) * i) / n);
          if (i) ctx.lineTo(x * sc + ox, y * sc + oy);
          else ctx.moveTo(x * sc + ox, y * sc + oy);
        }
      };
      ctx.lineJoin = 'round';
      // groove
      ctx.beginPath();
      ctx.roundRect(S0 * sc, S0 * sc, (S1 - S0) * sc, (S1 - S0) * sc, CR * sc);
      ctx.lineWidth = lw;
      ctx.strokeStyle = alpha(color, 0.12);
      ctx.stroke();
      ctx.save();
      ctx.filter = `blur(${(lw * 0.12).toFixed(2)}px)`;
      ctx.beginPath();
      const ins = lw * 0.36;
      ctx.roundRect(S0 * sc + ins, S0 * sc + ins, (S1 - S0) * sc - 2 * ins, (S1 - S0) * sc - 2 * ins, CR * sc - ins);
      ctx.lineWidth = lw * 0.28;
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.stroke();
      ctx.restore();
      // gradient along the stroke via a conic gradient around the centre (the squircle is star-shaped)
      const [tx, ty] = pt(st), [hx, hy] = pt(st + len);
      const at = Math.atan2(ty * sc - cy, tx * sc - cx);
      let ah = Math.atan2(hy * sc - cy, hx * sc - cx);
      while (ah <= at) ah += TAU;
      const f = Math.min(0.999, (ah - at) / TAU);
      const h = (1 - f) / 2; // seam sits in the middle of the gap
      const grad = (c0: string, c1: string) => {
        const g = ctx.createConicGradient(at - h * TAU, cx, cy);
        g.addColorStop(0, c0);
        g.addColorStop(h, c0);
        g.addColorStop(h + f, c1);
        g.addColorStop(h + f + (1 - h - f) * 0.5, c1);
        g.addColorStop(1, c0);
        return g;
      };
      const speed = clamp((head - tail) * 2.2);
      glow(ctx, hx * sc, hy * sc, lw * 1.7, accent, 0.35 + 0.3 * speed);
      ctx.lineCap = 'round';
      ctx.save();
      ctx.filter = `blur(${(lw * 0.45).toFixed(2)}px)`;
      ctx.globalAlpha = 0.45 + 0.3 * speed;
      ctx.strokeStyle = grad(alpha(accent, 0), accent);
      ctx.lineWidth = lw * 1.1;
      path(st, st + len);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = grad(alpha(shade(accent, 0.2), 0.05), tint(accent, 0.5));
      ctx.lineWidth = lw;
      path(st, st + len);
      ctx.stroke();
      const kk = lw * 0.2;
      ctx.save();
      ctx.filter = `blur(${(lw * 0.08).toFixed(2)}px)`;
      ctx.lineWidth = lw * 0.26;
      ctx.strokeStyle = grad('rgba(255,255,255,0)', 'rgba(255,255,255,0.5)');
      path(st + 0.01, st + len - 0.01, LX * kk, LY * kk);
      ctx.stroke();
      ctx.restore();
    },
  },
  'SquircleTrace',
);

export const squircleTraceMeta: LoaderMeta = {
  id: 'squircle-trace',
  name: 'Squircle Trace',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy stretch-and-snap stroke laps a rounded-square groove, whipping through each corner.',
  tags: ['spinner', 'squircle', 'stretch', 'app-icon'],
  component: SquircleTrace,
};
