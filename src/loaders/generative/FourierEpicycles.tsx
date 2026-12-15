import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { dot, glow, taperTrail } from './_utils';

// three rotating arms: frequency × radius (viewBox units)
const ARMS: [number, number][] = [
  [1, 19],
  [-2, 10],
  [4, 6],
];
const TRAIL = 72;
const SPAN = TAU * 0.62;

/** Three chained arms spinning at 1, −2 and 4 turns draw a three-lobed curve with a tapered ink trail. */
export const FourierEpicycles = createCanvasLoader<{ pts: Float32Array }>(
  {
    init: () => ({ pts: new Float32Array(TRAIL * 2) }),
    draw: ({ ctx, t, w, color, accent }, s) => {
      const k = w / 100;
      const cx = w / 2, cy = w / 2;
      const th0 = t * 1.15;
      const tip = (th: number): [number, number] => {
        let x = cx, y = cy;
        for (const [f, r] of ARMS) {
          x += Math.cos(f * th - Math.PI / 2) * r * k * 1.06;
          y += Math.sin(f * th - Math.PI / 2) * r * k * 1.06;
        }
        return [x, y];
      };
      for (let i = 0; i < TRAIL; i++) {
        const [x, y] = tip(th0 - SPAN * (1 - i / (TRAIL - 1)));
        s.pts[i * 2] = x;
        s.pts[i * 2 + 1] = y;
      }
      glow(ctx, cx, cy, w * 0.44, accent, 0.14);
      // trail: glow then crisp tapered ink
      taperTrail(ctx, s.pts, TRAIL, w * 0.02, w * 0.085, (q) => alpha(accent, 0.16 * q));
      taperTrail(ctx, s.pts, TRAIL, w * 0.006, w * 0.034, (q) => mix(color, accent, q * 0.8, q * q));
      // arms + joints
      ctx.lineCap = 'round';
      let x = cx, y = cy;
      ARMS.forEach(([f, r], i) => {
        const R = r * k * 1.06;
        ctx.lineWidth = Math.max(0.8, w * 0.01);
        ctx.strokeStyle = alpha(color, 0.12);
        ctx.beginPath();
        ctx.arc(x, y, R, 0, TAU);
        ctx.stroke();
        const nx = x + Math.cos(f * th0 - Math.PI / 2) * R, ny = y + Math.sin(f * th0 - Math.PI / 2) * R;
        ctx.lineWidth = Math.max(1, w * (0.026 - i * 0.004));
        ctx.strokeStyle = alpha(color, 0.75 - i * 0.12);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        dot(ctx, x, y, w * (0.022 - i * 0.003), alpha(color, 0.9));
        x = nx;
        y = ny;
      });
      glow(ctx, x, y, w * 0.12, accent, 0.6);
      dot(ctx, x, y, w * 0.03, mix(accent, '#ffffff', 0.35));
    },
  },
  'FourierEpicycles',
);

export const fourierEpicyclesMeta: LoaderMeta = {
  id: 'fourier-epicycles',
  name: 'Fourier Epicycles',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three chained arms spinning at 1, −2 and 4 turns trace a three-lobed curve with a tapered trail.',
  tags: ['fourier', 'epicycles', 'harmonics', 'trace'],
  component: FourierEpicycles,
};
