import { createCanvasLoader, alpha, mix, clamp, type LoaderMeta } from '../../lib';

const N = 9;
const SWEEP = 1.7; // seconds per pass
const LAGS = 14, LAG = 0.035;

/** Beam position in grid units (0..1, overshooting slightly) — smooth ping-pong. */
const beam = (t: number) => 0.5 - 0.62 * Math.cos((Math.PI * t) / SWEEP);

/** A soft scanning beam sweeps a dot matrix up and down, waking dots that linger with an afterglow. */
export const ScanMatrix = createCanvasLoader<{ bits: Float32Array }>(
  {
    init: ({ rand }) => {
      const bits = new Float32Array(N * N);
      for (let i = 0; i < bits.length; i++) bits[i] = rand();
      return { bits };
    },
    draw: ({ ctx, t, w, h, color, accent }, { bits }) => {
      const size = w * 0.76;
      const ox = (w - size) / 2, oy = (h - size) / 2;
      const step = size / (N - 1);
      const b = beam(t);
      const by = oy + b * size;

      // beam band
      const band = w * 0.11;
      const g = ctx.createLinearGradient(0, by - band, 0, by + band);
      g.addColorStop(0, alpha(accent, 0));
      g.addColorStop(0.5, alpha(accent, 0.22));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(ox - step * 0.6, by - band, size + step * 1.2, band * 2);
      ctx.fillStyle = alpha(accent, 0.55);
      ctx.fillRect(ox - step * 0.6, by - Math.max(0.5, w / 300), size + step * 1.2, Math.max(1, w / 150));

      const past: number[] = [];
      for (let l = 0; l < LAGS; l++) past.push(beam(t - l * LAG));
      const r0 = Math.max(0.7, w * 0.019);
      for (let j = 0; j < N; j++) {
        const gy = j / (N - 1);
        let v = 0;
        for (let l = 0; l < LAGS; l++) {
          const d = (gy - past[l]) / 0.07;
          v = Math.max(v, Math.exp(-d * d) * (1 - l / LAGS) ** 1.4);
        }
        for (let i = 0; i < N; i++) {
          const bit = bits[j * N + i];
          const lit = clamp(v * (0.55 + 0.6 * bit));
          const hot = bit > 0.62 ? lit : 0;
          const x = ox + i * step, y = oy + j * step;
          const r = r0 * (0.8 + 0.9 * lit);
          ctx.fillStyle = hot > 0.02 ? mix(color, accent, hot, 0.25 + 0.75 * lit) : alpha(color, 0.2 + 0.8 * lit);
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  },
  'ScanMatrix',
);

export const scanMatrixMeta: LoaderMeta = {
  id: 'grid-scan-matrix',
  name: 'Scan Matrix',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A soft beam sweeps a dot matrix, waking data dots that linger in a fading afterglow.',
  tags: ['scan', 'beam', 'matrix', 'dots', 'reading'],
  component: ScanMatrix,
};
