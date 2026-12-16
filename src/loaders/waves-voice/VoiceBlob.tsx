import { createCanvasLoader, alpha, mix, clamp, noise2, TAU, type LoaderMeta } from '../../lib';
import { glow } from './_utils';

const N = 72;

/** A glossy liquid orb that wobbles and swells with the voice, like an assistant speaking. */
export const VoiceBlob = createCanvasLoader<{ h: number; v: number }>(
  {
    init: () => ({ h: 0.4, v: 0 }),
    draw: ({ ctx, t, dt, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2;
      // speech-like level, followed by a soft spring so the orb has inertia
      const target = 0.15 + 0.85 * clamp(0.5 + 0.95 * noise2(t * 1.9, 2.7)) * clamp(0.6 + 0.7 * noise2(t * 0.6, 8.1));
      const step = Math.min(dt, 1 / 30);
      s.v += ((target - s.h) * 90 - s.v * 11) * step;
      s.h += s.v * step;
      const lv = clamp(s.h, 0, 1.15);
      const R0 = w * (0.25 + 0.035 * lv);

      const shape = (k: number, ph: number) => {
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const th = (i / N) * TAU;
          const d =
            0.07 * Math.sin(3 * th + t * 2.1 + ph) +
            0.045 * Math.sin(5 * th - t * 3.2 + ph * 1.7) +
            0.03 * Math.sin(2 * th + t * 1.3);
          const r = R0 * k * (1 + (0.4 + 0.9 * lv) * d);
          const x = cx + Math.cos(th) * r, y = cy + Math.sin(th) * r;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.closePath();
      };

      // bloom that breathes with the level
      glow(ctx, cx, cy, w * (0.36 + 0.08 * lv), accent, 0.3 + 0.3 * lv);
      // outer translucent membrane
      shape(1.16, 2.4);
      ctx.fillStyle = alpha(accent, 0.16 + 0.1 * lv);
      ctx.fill();

      // liquid body
      shape(1, 0);
      const g = ctx.createRadialGradient(cx - R0 * 0.4, cy - R0 * 0.45, R0 * 0.05, cx, cy, R0 * 1.2);
      g.addColorStop(0, mix(accent, '#ffffff', 0.6));
      g.addColorStop(0.45, accent);
      g.addColorStop(1, mix(accent, '#000000', 0.5));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.save();
      ctx.clip();
      // a slow inner swirl of the primary colour
      const sa = t * 0.9;
      const ix = cx + Math.cos(sa) * R0 * 0.35, iy = cy + Math.sin(sa) * R0 * 0.3;
      const ig = ctx.createRadialGradient(ix, iy, 0, ix, iy, R0 * 0.75);
      ig.addColorStop(0, mix(color, accent, 0.35, 0.5));
      ig.addColorStop(1, mix(color, accent, 0.35, 0));
      ctx.fillStyle = ig;
      ctx.fillRect(cx - R0 * 1.4, cy - R0 * 1.4, R0 * 2.8, R0 * 2.8);
      // bounce light, lower-right edge
      ctx.lineCap = 'round';
      ctx.strokeStyle = alpha(mix(accent, '#ffffff', 0.5), 0.35);
      ctx.lineWidth = w * 0.03;
      ctx.beginPath();
      ctx.arc(cx, cy, R0 * 1.0, Math.PI * 0.12, Math.PI * 0.62);
      ctx.stroke();
      ctx.restore();
      // rim light on the lit edge
      ctx.strokeStyle = alpha('#ffffff', 0.42);
      ctx.lineWidth = Math.max(0.8, w * 0.012);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, R0 * 0.86, Math.PI * 1.05, Math.PI * 1.5);
      ctx.stroke();
      // specular
      const sx = cx - R0 * 0.36, sy = cy - R0 * 0.42;
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R0 * 0.36);
      sg.addColorStop(0, alpha('#ffffff', 0.75));
      sg.addColorStop(1, alpha('#ffffff', 0));
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(sx, sy, R0 * 0.36, R0 * 0.22, -0.7, 0, TAU);
      ctx.fill();
    },
  },
  'VoiceBlob',
);

export const voiceBlobMeta: LoaderMeta = {
  id: 'voice-liquid-blob',
  name: 'Voice Blob',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy liquid orb wobbles and swells with the voice, like an assistant speaking.',
  tags: ['voice', 'orb', 'liquid', 'assistant', 'glossy'],
  component: VoiceBlob,
};
