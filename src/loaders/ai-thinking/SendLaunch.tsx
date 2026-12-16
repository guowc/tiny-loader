import { createCanvasLoader, alpha, fract, smoothstep, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { easeOutBack, glow } from './_utils';
import { contact, shade, sphere, tint } from './_material';

const P = 1.9;
const BR = 26;

/** Arrow offset (100-units, +down), vertical stretch, and visibility for phase p. */
function arrow(p: number) {
  if (p < 0.18) return { dy: 3.2 * easeInOutCubic(p / 0.18), st: 1 - 0.08 * easeInOutCubic(p / 0.18) };
  if (p < 0.45) {
    const q = (p - 0.18) / 0.27;
    return { dy: 3.2 - 51 * Math.pow(q, 2.2), st: 0.92 + 0.4 * Math.sin(Math.PI * Math.min(1, q * 1.3)) };
  }
  if (p < 0.8) {
    const q = (p - 0.45) / 0.35;
    return { dy: 44 * (1 - easeOutBack(q, 1.8)), st: 1 + 0.12 * (1 - smoothstep(0, 0.6, q)) };
  }
  return { dy: 0, st: 1 };
}

/** A glossy send button: it presses in, the arrow launches up and out, and a fresh arrow springs back into place. */
export const SendLaunch = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const u = w / 100;
      const cx = 50 * u, cy = 47 * u;
      const p = fract(t / P);
      let s: number;
      if (p < 0.18) s = 1 - 0.07 * easeInOutCubic(p / 0.18);
      else {
        const q = p - 0.18;
        s = 1 - 0.07 * Math.exp(-q * 13) * Math.cos(q * 30);
      }
      const burst = Math.sin(Math.PI * smoothstep(0.17, 0.5, p));
      const R = BR * u * s;

      contact(ctx, cx, cy + BR * u + 4 * u, R * 0.92, 4.5 * u, 0.42 + 2.5 * (1 - s));
      glow(ctx, cx, cy, 44 * u, accent, 0.18 + 0.32 * burst);
      sphere(ctx, cx, cy, R, accent, { spec: 0.38, light: 0.42, dark: 0.45 });

      // arrow, clipped to the button face
      const { dy, st } = arrow(p);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R - 1.2 * u, 0, TAU);
      ctx.clip();
      // light streak left by the launching arrow
      if (p > 0.2 && p < 0.55) glow(ctx, cx, cy - 16 * u, 16 * u, '#ffffff', 0.35 * burst);
      const k = u * s;
      const draw = (ox: number, oy: number, col: string) => {
        ctx.save();
        ctx.translate(cx + ox, cy + oy + dy * k);
        ctx.scale(1, st);
        ctx.strokeStyle = col;
        ctx.lineWidth = 6.4 * k;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 11.5 * k);
        ctx.lineTo(0, -10.5 * k);
        ctx.moveTo(-9.5 * k, -1.5 * k);
        ctx.lineTo(0, -11 * k);
        ctx.lineTo(9.5 * k, -1.5 * k);
        ctx.stroke();
        ctx.restore();
      };
      draw(0, 1.6 * k, shade(accent, 0.55, 0.55)); // engraved shadow
      draw(0, 0, tint(color, 0.55));
      ctx.restore();

      // crisp rim on the shadow side
      ctx.lineWidth = 1.2 * u;
      ctx.strokeStyle = alpha('#000000', 0.22);
      ctx.beginPath();
      ctx.arc(cx, cy, R - 0.6 * u, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    },
  },
  'SendLaunch',
);

export const sendLaunchMeta: LoaderMeta = {
  id: 'ai-send-launch',
  name: 'Send Launch',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy send button presses in, launches its arrow up and out, and a fresh arrow springs back.',
  tags: ['send', 'button', 'arrow', 'prompt', 'spring'],
  component: SendLaunch,
};
