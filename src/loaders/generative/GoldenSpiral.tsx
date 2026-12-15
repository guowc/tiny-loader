import { createCanvasLoader, alpha, mix, fract, smoothstep, type LoaderMeta } from '../../lib';
import { cmul, cpolar, glow, type C } from './_utils';

const PHI = (1 + Math.sqrt(5)) / 2;
// Golden rectangle [0,φ]×[0,1]. S(z) = a z + b maps it onto its own remainder after cutting the left square.
// a = -i/φ (quarter turn clockwise, shrink by φ); fixed point EYE = b / (1 - a)
const B: C = [1, 1];
const den = 1 + 1 / (PHI * PHI);
const EYE: C = [(B[0] * 1 + B[1] * (1 / PHI)) / den, (B[1] * 1 - B[0] * (1 / PHI)) / den];
const SQ: C[] = [[0, 0], [1, 0], [1, 1], [0, 1]];
const ARC_N = 14;
const ARC: C[] = Array.from({ length: ARC_N + 1 }, (_, i) => {
  const a = Math.PI - (i / ARC_N) * (Math.PI / 2);
  return [1 + Math.cos(a), Math.sin(a)];
});
const P = 2.6;
const D0 = -2, D1 = 9;

/** Fibonacci squares and their golden spiral zoom endlessly toward the eye, one φ step per beat. */
export const GoldenSpiral = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const u = fract(t / P);
      const cx = 50 * k, cy = 50 * k;
      const K = 40 * k;
      glow(ctx, cx, cy, w * 0.3, accent, 0.4);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let n = D0; n <= D1 + 1; n++) {
        const d = n - u;
        if (d < D0 || d > D1) continue;
        const vis = smoothstep(D0, D0 + 1, d) * (1 - smoothstep(D1 - 3, D1, d));
        if (vis < 0.01) continue;
        const m = cpolar(Math.pow(PHI, -d), (-d * Math.PI) / 2);
        const map = (z: C): C => {
          const r = cmul(m, [z[0] - EYE[0], z[1] - EYE[1]]);
          return [cx + r[0] * K, cy - r[1] * K];
        };
        // square
        ctx.beginPath();
        SQ.forEach((z, i) => {
          const [x, y] = map(z);
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        });
        ctx.closePath();
        ctx.lineWidth = Math.max(0.8, w * 0.014);
        ctx.strokeStyle = alpha(color, 0.3 * vis);
        ctx.stroke();
        // arc: glow + crisp
        ctx.beginPath();
        ARC.forEach((z, i) => {
          const [x, y] = map(z);
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        });
        const q = smoothstep(-1, D1 - 3, d);
        ctx.lineWidth = w * 0.07;
        ctx.strokeStyle = alpha(accent, 0.14 * vis);
        ctx.stroke();
        ctx.lineWidth = Math.max(1.2, w * 0.032);
        ctx.strokeStyle = mix(color, accent, q, vis);
        ctx.stroke();
      }
      // soft circular vignette so the squares swelling past the frame dissolve instead of clipping
      const v = ctx.createRadialGradient(cx, cy, w * 0.3, cx, cy, w * 0.5);
      v.addColorStop(0, '#000');
      v.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, w, w);
      ctx.globalCompositeOperation = 'source-over';
    },
  },
  'GoldenSpiral',
);

export const goldenSpiralMeta: LoaderMeta = {
  id: 'golden-spiral',
  name: 'Golden Spiral',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Fibonacci squares and their golden spiral zoom endlessly toward the eye, one φ step per beat.',
  tags: ['golden ratio', 'fibonacci', 'spiral', 'zoom'],
  component: GoldenSpiral,
};
