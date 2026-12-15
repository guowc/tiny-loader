import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';

const N = 90;
const TAIL = 2.4; // seconds of ink visible

/** A pen circles in place over scrolling paper, writing an endless line of cursive loops. */
export const CursiveLoops = createCanvasLoader<{ px: Float32Array; py: Float32Array }>(
  {
    init: () => ({ px: new Float32Array(N + 1), py: new Float32Array(N + 1) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const om = TAU / 0.85; // loop rate
      const v = w * 0.24; // paper speed
      const x0 = w * 0.68, cy = h * 0.5;
      // paper-space curve, written at param tau; screen x scrolls left by v*(t - tau)
      const at = (tau: number, i: number) => {
        const B = w * 0.14 * (1 + 0.18 * Math.sin(tau * 0.9));
        s.px[i] = x0 - v * (t - tau) - B * Math.sin(om * tau);
        s.py[i] = cy - B * Math.cos(om * tau) * 0.95;
      };
      for (let i = 0; i <= N; i++) at(t - TAIL * (1 - i / N), i);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const lw = Math.max(1.2, w * 0.03);
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < N; i++) {
          const k = (i + 1) / N; // 1 at the pen
          const fadeX = Math.min(1, Math.max(0, (s.px[i] - w * 0.06) / (w * 0.22)));
          const a = Math.pow(k, 1.1) * fadeX;
          if (a < 0.01) continue;
          ctx.beginPath();
          ctx.moveTo(s.px[i], s.py[i]);
          ctx.lineTo(s.px[i + 1], s.py[i + 1]);
          if (pass === 0) {
            if (k < 0.55) continue;
            ctx.strokeStyle = alpha(accent, 0.3 * a);
            ctx.lineWidth = lw * 3;
          } else {
            ctx.strokeStyle = mix(color, accent, Math.pow(k, 3), a);
            ctx.lineWidth = lw * (0.55 + 0.45 * k);
          }
          ctx.stroke();
        }
      }
      // pen tip
      const hx = s.px[N], hy = s.py[N];
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, w * 0.1);
      g.addColorStop(0, alpha(accent, 0.6));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, w * 0.1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix(accent, '#ffffff', 0.4);
      ctx.beginPath();
      ctx.arc(hx, hy, lw * 0.9, 0, TAU);
      ctx.fill();
    },
  },
  'CursiveLoops',
);

export const cursiveLoopsMeta: LoaderMeta = {
  id: 'cursive-loops',
  name: 'Cursive Loops',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A pen circles over scrolling paper, writing an endless line of cursive loops.',
  tags: ['pen', 'handwriting', 'loops', 'cursive', 'stroke'],
  component: CursiveLoops,
};
