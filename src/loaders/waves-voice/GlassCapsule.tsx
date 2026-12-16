import { createCanvasLoader, alpha, mix, clamp, noise2, TAU, type LoaderMeta } from '../../lib';
import { glow, shadow } from './_utils';

const N = 48;

/** A glass capsule half-filled with glowing liquid whose surface ripples into a live voice wave. */
export const GlassCapsule = createCanvasLoader<{ h: number; v: number }>(
  {
    init: () => ({ h: 0.4, v: 0 }),
    draw: ({ ctx, t, dt, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2;
      const W = w * 0.8, H = h * 0.36, x0 = cx - W / 2, y0 = cy - H / 2, rr = H / 2;
      const target = 0.12 + 0.88 * clamp(0.5 + 0.95 * noise2(t * 1.7, 4.4));
      const step = Math.min(dt, 1 / 30);
      s.v += ((target - s.h) * 110 - s.v * 12) * step;
      s.h += s.v * step;
      const lv = clamp(s.h, 0, 1.1);

      shadow(ctx, cx, y0 + H + h * 0.06, W * 0.46, h * 0.045, 0.45);
      // glass back wall
      const back = ctx.createLinearGradient(0, y0, 0, y0 + H);
      back.addColorStop(0, alpha(color, 0.05));
      back.addColorStop(1, alpha(color, 0.12));
      ctx.fillStyle = back;
      ctx.beginPath();
      ctx.roundRect(x0, y0, W, H, rr);
      ctx.fill();

      // liquid with a travelling voice surface (fixed ends, swelling middle)
      const level = y0 + H * 0.56;
      const amp = H * (0.06 + 0.24 * lv);
      const surf = (u: number) => {
        const env = Math.sin(Math.PI * u);
        return level - amp * env * (0.65 * Math.sin(u * 11 - t * 7) + 0.35 * Math.sin(u * 19 + t * 5.3));
      };
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x0, y0, W, H, rr);
      ctx.clip();
      glow(ctx, cx, level, W * 0.45, accent, 0.25 + 0.3 * lv);
      ctx.beginPath();
      ctx.moveTo(x0, y0 + H);
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        ctx.lineTo(x0 + u * W, surf(u));
      }
      ctx.lineTo(x0 + W, y0 + H);
      ctx.closePath();
      const lg = ctx.createLinearGradient(0, level - amp, 0, y0 + H);
      lg.addColorStop(0, mix(accent, '#ffffff', 0.35));
      lg.addColorStop(0.35, accent);
      lg.addColorStop(1, mix(accent, '#000000', 0.45));
      ctx.fillStyle = lg;
      ctx.fill();
      // bright meniscus along the surface
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        if (i) ctx.lineTo(x0 + u * W, surf(u));
        else ctx.moveTo(x0, surf(0));
      }
      ctx.strokeStyle = mix(accent, '#ffffff', 0.6, 0.9);
      ctx.lineWidth = Math.max(1, w * 0.018);
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();

      // glass front: rim and a long specular strip across the top
      const rim = ctx.createLinearGradient(0, y0, 0, y0 + H);
      rim.addColorStop(0, alpha('#ffffff', 0.5));
      rim.addColorStop(0.5, alpha(color, 0.18));
      rim.addColorStop(1, alpha(color, 0.35));
      ctx.strokeStyle = rim;
      ctx.lineWidth = Math.max(1, w * 0.02);
      ctx.beginPath();
      ctx.roundRect(x0, y0, W, H, rr);
      ctx.stroke();
      const sp = ctx.createLinearGradient(x0, 0, x0 + W, 0);
      sp.addColorStop(0, alpha('#ffffff', 0));
      sp.addColorStop(0.2, alpha('#ffffff', 0.5));
      sp.addColorStop(0.7, alpha('#ffffff', 0.18));
      sp.addColorStop(1, alpha('#ffffff', 0));
      ctx.fillStyle = sp;
      ctx.beginPath();
      ctx.roundRect(x0 + rr * 0.6, y0 + H * 0.12, W - rr * 1.2, H * 0.13, H * 0.065);
      ctx.fill();
      // tiny glint on the left cap
      ctx.fillStyle = alpha('#ffffff', 0.35);
      ctx.beginPath();
      ctx.ellipse(x0 + rr * 0.45, cy + H * 0.08, H * 0.05, H * 0.16, 0.2, 0, TAU);
      ctx.fill();
    },
  },
  'GlassCapsule',
);

export const glassCapsuleMeta: LoaderMeta = {
  id: 'voice-glass-capsule',
  name: 'Glass Capsule',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glass capsule of glowing liquid whose surface ripples into a live voice wave.',
  tags: ['capsule', 'glass', 'liquid', 'voice', 'meter'],
  component: GlassCapsule,
};
