import { createCanvasLoader, mix, fract, clamp, smoothstep, type LoaderMeta } from '../../lib';
import { easeOutBack, glow } from './_utils';
import { contact, groove, slab, sphere, tint } from './_material';

const P = 2.6;
const TX = 14, TW = 72, TH = 36, KR = 14;
const X_OFF = TX + TH / 2, X_ON = TX + TW - TH / 2;

/** Knob position 0..1 plus normalized speed, for one half-cycle that starts at `a`. */
const travel = (p: number, a: number) => {
  const q = clamp((p - a) / 0.3);
  const pos = easeOutBack(q, 1.6);
  // speed of an ease-in-out-ish curve, peaks mid-way (for squash & stretch)
  const v = Math.sin(Math.PI * clamp(q / 0.75));
  return { pos, v: q > 0 && q < 0.75 ? v : 0 };
};

/** A glossy "think" toggle: the knob jelly-slides across, the accent fill chases it in, glows, and slides back off. */
export const ThinkToggle = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const u = w / 100;
      const cy = 50 * u;
      const p = fract(t / P);
      const on = travel(p, 0.04), off = travel(p, 0.54);
      const pos = p < 0.54 ? on.pos : 1 - off.pos;
      const v = p < 0.54 ? on.v : off.v;
      const kx = (X_OFF + (X_ON - X_OFF) * pos) * u;
      const lit = smoothstep(0.15, 0.85, pos);
      const settle = Math.sin(Math.PI * smoothstep(0.24, 0.5, p));

      const x0 = TX * u, y0 = cy - (TH / 2) * u, tw = TW * u, th = TH * u, r = th / 2;
      // soft bloom behind the active track
      glow(ctx, kx, cy, 36 * u, accent, 0.12 + 0.3 * lit + 0.12 * settle);
      // solid recessed track
      groove(ctx, x0, y0, tw, th, r, color, 0.12);
      // accent fill that follows the knob
      const fw = kx - x0 + KR * u + 2.5 * u;
      if (lit > 0.01) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x0, y0, tw, th, r);
        ctx.clip();
        slab(ctx, x0, y0, Math.min(tw, fw), th, r, accent, { a: lit, spec: 0.22, light: 0.25, dark: 0.3, rim: 0.7 });
        ctx.restore();
      }
      // knob: squash & stretch with speed
      const sx = 1 + 0.2 * v, sy = 1 - 0.1 * v;
      contact(ctx, kx, cy + 3.5 * u, KR * u * 0.95 * sx, KR * u * 0.7, 0.4);
      ctx.save();
      ctx.translate(kx, cy);
      ctx.scale(sx, sy);
      sphere(ctx, 0, 0, KR * u, tint(color, 0.35), { spec: 0.7, light: 0.7, dark: 0.32 });
      // faint accent bounce light on the knob's lower edge when on
      if (lit > 0.02) {
        const bl = ctx.createLinearGradient(0, 0, 0, KR * u);
        bl.addColorStop(0, 'rgba(0,0,0,0)');
        bl.addColorStop(1, mix(accent, '#ffffff', 0.3, 0.45 * lit));
        ctx.fillStyle = bl;
        ctx.beginPath();
        ctx.arc(0, 0, KR * u, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.fill();
      }
      ctx.restore();
    },
  },
  'ThinkToggle',
);

export const thinkToggleMeta: LoaderMeta = {
  id: 'ai-think-toggle',
  name: 'Think Toggle',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy toggle knob jelly-slides on, its accent fill chasing behind, then slides back off.',
  tags: ['toggle', 'switch', 'reasoning', 'glossy', 'ui'],
  component: ThinkToggle,
};
