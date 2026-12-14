import { createCanvasLoader, alpha, mix, noise2, TAU, type LoaderMeta } from '../../lib';

const LAYERS = [
  { k: 2.2, w: 3.1, ph: 0.0, mixT: 0.0, amp: 1.0 },
  { k: 3.1, w: -2.4, ph: 1.7, mixT: 1.0, amp: 0.85 },
  { k: 2.7, w: 2.0, ph: 3.4, mixT: 0.5, amp: 0.7 },
  { k: 4.0, w: -3.3, ph: 5.1, mixT: 0.75, amp: 0.55 },
];
const SAMPLES = 64;

/** Layered, additive sine lobes that swell and breathe like a voice assistant listening. */
export const SiriWaves = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cy = h / 2, x0 = w * 0.08, x1 = w * 0.92, W = x1 - x0;
      ctx.globalCompositeOperation = 'lighter';
      LAYERS.forEach((L, li) => {
        const A = h * 0.36 * L.amp * (0.45 + 0.55 * (0.5 + 0.5 * noise2(t * 0.9, li * 7.7)));
        const centre = 0.5 + 0.18 * noise2(t * 0.5, li * 3.1 + 20);
        const yAt = (u: number) => {
          const d = (u - centre) / 0.5;
          const env = Math.exp(-d * d * 2.2) * Math.pow(Math.sin(Math.PI * u), 1.5);
          return A * env * Math.sin(u * L.k * TAU - t * L.w + L.ph);
        };
        const col = mix(color, accent, L.mixT);
        const g = ctx.createLinearGradient(0, cy - A, 0, cy + A);
        g.addColorStop(0, alpha(col, 0.05));
        g.addColorStop(0.5, alpha(col, 0.5));
        g.addColorStop(1, alpha(col, 0.05));
        ctx.fillStyle = g;
        ctx.beginPath();
        for (let i = 0; i <= SAMPLES; i++) {
          const u = i / SAMPLES;
          const y = cy + yAt(u);
          if (i) ctx.lineTo(x0 + u * W, y); else ctx.moveTo(x0 + u * W, y);
        }
        for (let i = SAMPLES; i >= 0; i--) {
          const u = i / SAMPLES;
          ctx.lineTo(x0 + u * W, cy - yAt(u) * 0.35);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = alpha(col, 0.55);
        ctx.lineWidth = Math.max(0.6, w / 140);
        ctx.beginPath();
        for (let i = 0; i <= SAMPLES; i++) {
          const u = i / SAMPLES;
          const y = cy + yAt(u);
          if (i) ctx.lineTo(x0 + u * W, y); else ctx.moveTo(x0 + u * W, y);
        }
        ctx.stroke();
      });
      ctx.globalCompositeOperation = 'source-over';
      const lg = ctx.createLinearGradient(x0, 0, x1, 0);
      lg.addColorStop(0, alpha(color, 0));
      lg.addColorStop(0.5, alpha(color, 0.35));
      lg.addColorStop(1, alpha(color, 0));
      ctx.strokeStyle = lg;
      ctx.lineWidth = Math.max(0.5, w / 200);
      ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke();
    },
  },
  'SiriWaves',
);

export const siriWavesMeta: LoaderMeta = {
  id: 'siri-waves',
  name: 'Siri Waves',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Layered additive sine lobes swell and breathe like an assistant listening.',
  tags: ['siri', 'voice', 'sine', 'assistant', 'additive'],
  component: SiriWaves,
};
