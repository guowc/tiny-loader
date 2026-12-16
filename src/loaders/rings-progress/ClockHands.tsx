import { createCanvasLoader, alpha, clamp, easeInOutQuint, fract, TAU, type LoaderMeta } from '../../lib';
import { spring } from './_utils';
import { glossy, glow, shade, sphere, tint } from './_material';

const P = 1.5;

/** A glossy watch face whose minute hand whips a full turn, then the hour hand springs one notch forward. */
export const ClockHands = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.39, bz = w * 0.075;
      const k = Math.floor(t / P), p = fract(t / P);
      const m = (k + easeInOutQuint(clamp(p / 0.7))) * TAU;
      const h = (k + spring(clamp((p - 0.6) / 0.4), 6, 2.4)) * (TAU / 12) + TAU / 6;
      const whip = Math.sin(Math.PI * clamp(p / 0.7));
      // face: dark glass with a faint accent glow from the moving hand
      const face = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, 0, cx, cy, R);
      face.addColorStop(0, alpha(color, 0.12));
      face.addColorStop(1, alpha(color, 0.03));
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.fill();
      glow(ctx, cx, cy, R * 0.95, accent, 0.12 + 0.2 * whip);
      // bezel: metallic lit band with inner shadow
      const bg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      bg.addColorStop(0, tint(color, 0.5));
      bg.addColorStop(0.5, color);
      bg.addColorStop(1, shade(color, 0.45));
      ctx.lineWidth = bz;
      ctx.strokeStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();
      ctx.save();
      ctx.filter = `blur(${(bz * 0.25).toFixed(2)}px)`;
      ctx.lineWidth = bz * 0.35;
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.arc(cx, cy, R - bz * 0.55, 0, TAU);
      ctx.stroke();
      ctx.restore();
      // hour ticks
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4;
        ctx.fillStyle = alpha(color, 0.35);
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * R * 0.7, cy + Math.sin(a) * R * 0.7, w * 0.014, 0, TAU);
        ctx.fill();
      }
      const hand = (ang: number, len: number, th: number, c: string, sh: number) => {
        const build = (ox = 0, oy = 0) => () => {
          ctx.beginPath();
          ctx.save();
          ctx.translate(cx + ox, cy + oy);
          ctx.rotate(ang - Math.PI / 2);
          ctx.roundRect(-th / 2, -th / 2, len + th, th, th / 2);
          ctx.restore();
        };
        // drop shadow
        ctx.save();
        ctx.filter = `blur(${(th * 0.35).toFixed(2)}px)`;
        build(w * 0.012, w * 0.02)();
        ctx.fillStyle = `rgba(0,0,0,${sh})`;
        ctx.fill();
        ctx.restore();
        glossy(ctx, build(), cx - len, cy - len, 2 * len, 2 * len, c, { spec: 0.45, rim: 0.4 });
      };
      hand(h, R * 0.45, w * 0.085, color, 0.4);
      const tipX = cx + Math.cos(m - Math.PI / 2) * R * 0.62, tipY = cy + Math.sin(m - Math.PI / 2) * R * 0.62;
      glow(ctx, tipX, tipY, w * 0.18, accent, 0.3 + 0.35 * whip);
      hand(m, R * 0.66, w * 0.07, accent, 0.45);
      sphere(ctx, cx, cy, w * 0.055, tint(color, 0.2), 0.7);
    },
  },
  'ClockHands',
);

export const clockHandsMeta: LoaderMeta = {
  id: 'clock-hands',
  name: 'Clock Hands',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy watch face whose minute hand whips a full turn, then the hour hand springs one notch on.',
  tags: ['clock', 'time', 'spring', 'hands'],
  component: ClockHands,
};
