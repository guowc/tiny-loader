import { createCanvasLoader, alpha, mix, noise2, TAU, type LoaderMeta } from '../../lib';

const SAMPLES = 72;

/** A circular voice orb whose rim ripples with layered, noise-driven amplitude. */
export const AudioRing = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.27;
      const level = 0.35 + 0.65 * Math.max(0, Math.min(1, 0.5 + 0.9 * noise2(t * 1.3, 4.2)));
      // inner glow follows the level
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
      g.addColorStop(0, alpha(accent, 0.1 + 0.22 * level));
      g.addColorStop(0.7, alpha(accent, 0.06 * level));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineJoin = 'round';
      for (let L = 0; L < 3; L++) {
        const amp = w * 0.085 * level * (1 - L * 0.22);
        const ox = t * (0.55 + L * 0.2), oy = L * 11.3 - t * 0.3;
        ctx.strokeStyle = alpha(mix(color, accent, L / 2), 0.75 - L * 0.15);
        ctx.lineWidth = Math.max(0.7, w / (60 + L * 25));
        ctx.beginPath();
        for (let i = 0; i <= SAMPLES; i++) {
          const a = (i / SAMPLES) * TAU;
          const n = noise2(Math.cos(a) * 1.4 + ox, Math.sin(a) * 1.4 + oy) + 0.4 * noise2(Math.cos(a) * 3 - ox, Math.sin(a) * 3 + oy);
          const r = R + amp * n;
          const x = cx + Math.cos(a + t * 0.2) * r, y = cy + Math.sin(a + t * 0.2) * r;
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    },
  },
  'AudioRing',
);

export const audioRingMeta: LoaderMeta = {
  id: 'audio-ring',
  name: 'Audio Ring',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A circular voice orb whose rim ripples with layered amplitude.',
  tags: ['voice', 'orb', 'ring', 'audio', 'reactive'],
  component: AudioRing,
};
