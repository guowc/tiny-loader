import { createCanvasLoader, alpha, mix, clamp, TAU, type LoaderMeta } from '../../lib';
import { backOut, glow } from './_utils';

const ARMS = 6;
const BEAT = 1.25;

/** A bold six-arm asterisk that inhales, turns a sixth with springy overshoot, and blooms open again. */
export const AsteriskThink = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const cx = w / 2, cy = h / 2;
      const s = t / BEAT;
      const k = Math.floor(s), f = s - k;
      const turn = backOut(clamp((f - 0.08) / 0.62), 2.2);
      const rot = ((k + turn) * TAU) / ARMS - Math.PI / 2;
      const energy = Math.sin(Math.PI * clamp(f / 0.72));
      glow(ctx, cx, cy, 40 * u, accent, 0.18 + 0.22 * energy);
      ctx.lineCap = 'round';
      ctx.lineWidth = 7.5 * u;
      for (let i = 0; i < ARMS; i++) {
        // each arm contracts with a slight stagger, so the star blooms open in a swirl
        const g = Math.sin(Math.PI * clamp((f - i * 0.035) / 0.62));
        const len = (30 - 13 * g) * u;
        const a = rot + (i * TAU) / ARMS;
        const x = cx + Math.cos(a) * len, y = cy + Math.sin(a) * len;
        const hot = i === 0 ? 1 : 0;
        ctx.strokeStyle = hot ? mix(color, accent, 0.55 + 0.45 * energy) : alpha(color, 0.92);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x, y);
        ctx.stroke();
        if (hot) glow(ctx, x, y, 10 * u, accent, 0.55);
      }
      ctx.fillStyle = mix(color, accent, 0.5 * energy);
      ctx.beginPath();
      ctx.arc(cx, cy, 5 * u, 0, TAU);
      ctx.fill();
    },
  },
  'AsteriskThink',
);

export const asteriskThinkMeta: LoaderMeta = {
  id: 'asterisk-think',
  name: 'Asterisk Think',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A bold asterisk inhales, turns a sixth with springy overshoot, and blooms open again.',
  tags: ['asterisk', 'thinking', 'glyph', 'spring', 'chat'],
  component: AsteriskThink,
};
