import { createCanvasLoader, alpha, mix, noise2, TAU, type LoaderMeta } from '../../lib';

const N = 48;

/** A mirrored spectrum of bars radiates around a slowly turning circle. */
export const RadialSpectrum = createCanvasLoader<{ lv: Float32Array }>(
  {
    init: () => ({ lv: new Float32Array(N / 2 + 1) }),
    draw: ({ ctx, t, dt, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2, R0 = w * 0.2, Lmax = w * 0.2;
      const half = N / 2;
      const beat = 0.6 + 0.4 * Math.pow(0.5 + 0.5 * Math.sin(t * 4.2), 3);
      // smoothed levels for one half; mirrored for symmetry
      for (let i = 0; i <= half; i++) {
        const band = i / half;
        const target = Math.max(0, Math.min(1, (0.55 + 0.75 * noise2(t * 2.4 + i * 0.45, i * 1.3)) * (1 - band * 0.45) * beat));
        s.lv[i] += (target - s.lv[i]) * Math.min(1, dt * 14 || 1);
      }
      const rot = t * 0.25 - Math.PI / 2;
      ctx.strokeStyle = alpha(color, 0.12);
      ctx.lineWidth = Math.max(0.6, w / 150);
      ctx.beginPath(); ctx.arc(cx, cy, R0 * 0.82, 0, TAU); ctx.stroke();
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R0 * 0.8);
      g.addColorStop(0, alpha(accent, 0.25 * beat));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R0 * 0.8, 0, TAU); ctx.fill();
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1, (TAU * R0 / N) * 0.5);
      for (let i = 0; i < N; i++) {
        const k = i <= half ? i : N - i;
        const v = s.lv[k];
        const a = rot + (i / N) * TAU;
        const L = w * 0.012 + Lmax * v;
        const c = Math.cos(a), sn = Math.sin(a);
        ctx.strokeStyle = alpha(mix(color, accent, k / half), 0.45 + 0.55 * v);
        ctx.beginPath();
        ctx.moveTo(cx + c * R0, cy + sn * R0);
        ctx.lineTo(cx + c * (R0 + L), cy + sn * (R0 + L));
        ctx.stroke();
      }
    },
  },
  'RadialSpectrum',
);

export const radialSpectrumMeta: LoaderMeta = {
  id: 'radial-spectrum',
  name: 'Radial Spectrum',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A mirrored spectrum of bars radiates around a slowly turning circle.',
  tags: ['spectrum', 'radial', 'bars', 'audio', 'visualizer'],
  component: RadialSpectrum,
};
