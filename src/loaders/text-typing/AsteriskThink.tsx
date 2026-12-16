import { createCanvasLoader, alpha, mix, clamp, TAU, type LoaderMeta } from '../../lib';
import { backOut, glow } from './_utils';
import { shade, sphere, tint } from './_material';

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
      const lw = 7.8 * u;
      const dpr = ctx.getTransform().a;
      const arms: [number, number, number, number][] = [];
      for (let i = 0; i < ARMS; i++) {
        // each arm contracts with a slight stagger, so the star blooms open in a swirl
        const g = Math.sin(Math.PI * clamp((f - i * 0.035) / 0.62));
        const len = (30 - 13 * g) * u;
        const a = rot + (i * TAU) / ARMS;
        arms.push([a, len, Math.cos(a) * len, Math.sin(a) * len]);
      }
      // one shared drop shadow pass
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 5 * u * dpr;
      ctx.shadowOffsetY = 2.6 * u * dpr;
      ctx.strokeStyle = shade(color, 0.3);
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (const [, , dx, dy] of arms) {
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + dx, cy + dy);
      }
      ctx.stroke();
      ctx.restore();
      arms.forEach(([a, , dx, dy], i) => {
        const hot = i === 0;
        const c = hot ? mix(color, accent, 0.55 + 0.45 * energy) : color;
        // cross-section shading lit from the top-left, independent of arm angle
        const nx = -Math.sin(a), ny = Math.cos(a);
        const sg = nx + ny > 0 ? 1 : -1;
        const gx = nx * sg * lw * 0.5, gy = ny * sg * lw * 0.5;
        const gr = ctx.createLinearGradient(cx - gx, cy - gy, cx + gx, cy + gy);
        gr.addColorStop(0, tint(c, 0.45));
        gr.addColorStop(0.45, c);
        gr.addColorStop(1, shade(c, hot ? 0.4 : 0.42));
        ctx.strokeStyle = gr;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + dx, cy + dy);
        ctx.stroke();
        // specular streak on the lit side
        ctx.strokeStyle = alpha('#ffffff', hot ? 0.5 : 0.4);
        ctx.lineWidth = lw * 0.22;
        ctx.beginPath();
        ctx.moveTo(cx + dx * 0.3 - gx * 0.4, cy + dy * 0.3 - gy * 0.4);
        ctx.lineTo(cx + dx * 0.85 - gx * 0.4, cy + dy * 0.85 - gy * 0.4);
        ctx.stroke();
        if (hot) glow(ctx, cx + dx, cy + dy, 11 * u, accent, 0.55);
      });
      sphere(ctx, cx, cy, 5.6 * u, mix(color, accent, 0.5 * energy), { spec: 0.6 });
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
