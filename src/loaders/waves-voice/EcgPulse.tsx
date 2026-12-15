import { createCanvasLoader, alpha, mix, fract, TAU, type LoaderMeta } from '../../lib';

const P = 2.4; // one sweep across
const N = 120;
const BEATS = 2;

/** One heartbeat of PQRST at phase x in [0,1). */
function beat(x: number) {
  const g = (c: number, s: number, a: number) => a * Math.exp(-(((x - c) / s) ** 2));
  return g(0.18, 0.045, 0.1) + g(0.36, 0.014, -0.14) + g(0.4, 0.016, 1) + g(0.445, 0.016, -0.3) + g(0.66, 0.065, 0.2);
}

/** A monitor sweep writes a bold heartbeat trace that fades behind a glowing write-head. */
export const EcgPulse = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const x0 = w * 0.08, W = w * 0.84, cy = h * 0.6, A = h * 0.36;
      const head = fract(t / P);
      const X = (u: number) => x0 + u * W;
      const Y = (u: number) => cy - A * beat(fract(u * BEATS));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const lw = Math.max(1.3, w * 0.028);
      const GROUP = 4;
      // two passes: soft accent glow underneath, crisp trace on top
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < N; i += GROUP) {
          const uMid = (i + GROUP / 2) / N;
          const age = fract(head - uMid); // 0 = just drawn
          if (age > 0.9) continue; // clean gap ahead of the head
          const a = Math.pow(1 - age / 0.9, 1.8);
          if (pass === 0) {
            ctx.strokeStyle = alpha(accent, 0.3 * a);
            ctx.lineWidth = lw * 3;
          } else {
            ctx.strokeStyle = alpha(mix(accent, color, Math.min(1, age * 2.5)), a);
            ctx.lineWidth = lw;
          }
          ctx.beginPath();
          for (let k = i; k <= Math.min(N, i + GROUP); k++) {
            const u = k / N;
            if (k === i) ctx.moveTo(X(u), Y(u));
            else ctx.lineTo(X(u), Y(u));
          }
          ctx.stroke();
        }
      }
      const hx = X(head), hy = Y(head);
      const spike = Math.max(0, beat(fract(head * BEATS)));
      const r = w * (0.07 + 0.08 * spike);
      const gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, r);
      gr.addColorStop(0, alpha(accent, 0.7));
      gr.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(hx, hy, r, 0, TAU); ctx.fill();
      ctx.fillStyle = mix(color, '#ffffff', 0.4);
      ctx.beginPath(); ctx.arc(hx, hy, lw * 1.1, 0, TAU); ctx.fill();
    },
  },
  'EcgPulse',
);

export const ecgPulseMeta: LoaderMeta = {
  id: 'ecg-pulse',
  name: 'ECG Pulse',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A monitor sweep writes a bold heartbeat trace that fades behind a glowing head.',
  tags: ['ecg', 'heartbeat', 'pulse', 'monitor', 'line'],
  component: EcgPulse,
};
