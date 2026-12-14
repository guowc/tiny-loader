import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';

const N = 15;
const T = 30; // all pendulums realign every T seconds
const K = 18;

/** A fan of pendulums with tuned frequencies drifting through snakes, waves and chaos. */
export const PendulumWave = createCanvasLoader<{ xs: Float32Array }>(
  {
    init: () => ({ xs: new Float32Array(N * 2) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const px = w / 2, py = h * 0.12;
      const Lmax = h * 0.74, Lmin = h * 0.3;
      for (let i = 0; i < N; i++) {
        const f = (K + i) / T;
        const th = 0.52 * Math.cos(TAU * f * t);
        const L = Lmax - ((Lmax - Lmin) * i) / (N - 1);
        s.xs[i * 2] = px + Math.sin(th) * L;
        s.xs[i * 2 + 1] = py + Math.cos(th) * L;
      }
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(0.5, w / 220);
      for (let i = 0; i < N; i++) {
        ctx.strokeStyle = alpha(color, 0.09 + 0.06 * (i / N));
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(s.xs[i * 2], s.xs[i * 2 + 1]);
        ctx.stroke();
      }
      // a silky curve through the bobs
      ctx.strokeStyle = alpha(accent, 0.45);
      ctx.lineWidth = Math.max(0.8, w / 110);
      ctx.beginPath();
      ctx.moveTo(s.xs[0], s.xs[1]);
      for (let i = 1; i < N - 1; i++) {
        const mx = (s.xs[i * 2] + s.xs[i * 2 + 2]) / 2, my = (s.xs[i * 2 + 1] + s.xs[i * 2 + 3]) / 2;
        ctx.quadraticCurveTo(s.xs[i * 2], s.xs[i * 2 + 1], mx, my);
      }
      ctx.lineTo(s.xs[N * 2 - 2], s.xs[N * 2 - 1]);
      ctx.stroke();
      for (let i = 0; i < N; i++) {
        const k = i / (N - 1);
        ctx.fillStyle = mix(accent, color, k);
        ctx.beginPath();
        ctx.arc(s.xs[i * 2], s.xs[i * 2 + 1], Math.max(0.9, w * (0.034 - 0.012 * k)), 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = alpha(color, 0.7);
      ctx.beginPath();
      ctx.arc(px, py, Math.max(0.8, w * 0.018), 0, TAU);
      ctx.fill();
    },
  },
  'PendulumWave',
);

export const pendulumWaveMeta: LoaderMeta = {
  id: 'pendulum-wave',
  name: 'Pendulum Wave',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A fan of tuned pendulums drifts through snakes, waves and back into sync.',
  tags: ['pendulum', 'physics', 'wave', 'lines', 'harmonic'],
  component: PendulumWave,
};
