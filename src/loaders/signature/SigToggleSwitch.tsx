import { createCanvasLoader, alpha, mix, fract, clamp, type LoaderMeta } from '../../lib';
import { win } from './_utils';
import { INK, blob, pill } from './_paint';

const P = 2.8;
/** Underdamped step: eases off, overshoots a touch, settles exactly by u = 1. */
const step = (u: number, a = 7.5, w = 11) => {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return 1 - Math.exp(-a * u) * (Math.cos(w * u) + (a / w) * Math.sin(w * u));
};
const pos = (p: number) => step(win(p, 0.06, 0.36)) - step(win(p, 0.54, 0.4));

/** A glass toggle: the glossy knob slides across with a jelly stretch and the groove floods with light. */
export const SigToggleSwitch = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const p = fract(t / P);
      const x = pos(p);
      const v = (pos(Math.min(1, p + 0.01)) - pos(Math.max(0, p - 0.01))) / 0.02; // d(pos)/dp
      const speed = clamp(Math.abs(v) / 6);
      const on = clamp(x);
      const land = Math.exp(-Math.pow((p - 0.3) / 0.07, 2));
      const cy = w * 0.5;
      const TW = w * 0.68, TH = w * 0.32, tx = (w - TW) / 2, ty = cy - TH / 2;
      const pad = w * 0.032;
      const gx = tx + pad, gy = ty + pad, GW = TW - 2 * pad, GH = TH - 2 * pad;
      const r = GH / 2 - w * 0.014;
      const x0 = gx + GH / 2, x1 = gx + GW - GH / 2;
      const kx = x0 + (x1 - x0) * x;

      // drop shadow + housing bezel
      blob(ctx, w / 2, ty + TH + w * 0.035, TW * 0.55, w * 0.06, '#000000', 0.6);
      let g = ctx.createLinearGradient(0, ty, 0, ty + TH);
      g.addColorStop(0, mix(color, INK, 0.45));
      g.addColorStop(0.5, mix(color, INK, 0.7));
      g.addColorStop(1, mix(color, INK, 0.82));
      ctx.fillStyle = g;
      pill(ctx, tx, ty, TW, TH);
      ctx.fill();
      g = ctx.createLinearGradient(0, ty, 0, ty + TH);
      g.addColorStop(0, alpha('#ffffff', 0.5));
      g.addColorStop(0.4, alpha('#ffffff', 0.04));
      g.addColorStop(1, alpha('#ffffff', 0.16));
      ctx.strokeStyle = g;
      ctx.lineWidth = w * 0.01;
      ctx.stroke();

      // groove: recessed well with an inner shadow under its top lip
      pill(ctx, gx, gy, GW, GH);
      ctx.fillStyle = mix(color, INK, 0.9);
      ctx.fill();
      ctx.save();
      pill(ctx, gx, gy, GW, GH);
      ctx.clip();
      // light floods in from the left, up to the knob
      if (on > 0.001) {
        const fw = kx - gx + r;
        g = ctx.createLinearGradient(0, gy, 0, gy + GH);
        g.addColorStop(0, mix(accent, '#ffffff', 0.35));
        g.addColorStop(0.55, accent);
        g.addColorStop(1, mix(accent, INK, 0.35));
        ctx.globalAlpha = 0.25 + 0.75 * on;
        ctx.fillStyle = g;
        pill(ctx, gx, gy, fw, GH);
        ctx.fill();
        ctx.globalAlpha = 1;
        blob(ctx, kx - r * 0.8, cy, GW * 0.5, GH * 0.6, mix(accent, '#ffffff', 0.4), 0.35 * on + 0.35 * land);
      }
      g = ctx.createLinearGradient(0, gy, 0, gy + GH);
      g.addColorStop(0, alpha('#000000', 0.55));
      g.addColorStop(0.3, alpha('#000000', 0));
      g.addColorStop(0.82, alpha('#000000', 0));
      g.addColorStop(1, alpha('#ffffff', 0.12));
      ctx.fillStyle = g;
      ctx.fillRect(gx, gy, GW, GH);
      // knob's soft contact shadow inside the groove
      blob(ctx, kx + w * 0.012, cy + r * 0.35, r * 1.25 * (1 + 0.3 * speed), r * 0.85, '#000000', 0.6);
      ctx.restore();

      // outer bloom when switched on
      blob(ctx, w / 2 + (x - 0.5) * TW * 0.3, cy, TW * 0.7, TH * 0.9, accent, 0.12 * on + 0.28 * land);

      // knob: a glossy capsule that stretches with speed and squashes on landing
      const sxk = 1 + 0.32 * speed + 0.06 * land, syk = 1 - 0.1 * speed - 0.06 * land;
      const kw = 2 * r * sxk, kh = 2 * r * syk;
      const kx0 = kx - kw / 2 - Math.sign(v) * r * 0.12 * speed, ky0 = cy - kh / 2;
      g = ctx.createRadialGradient(kx0 + kw * 0.32, ky0 + kh * 0.26, r * 0.05, kx0 + kw * 0.5, ky0 + kh * 0.5, r * 1.15 * sxk);
      const kc = mix(color, '#ffffff', 0.35);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.45, kc);
      g.addColorStop(1, mix(kc, INK, 0.45));
      ctx.fillStyle = g;
      pill(ctx, kx0, ky0, kw, kh);
      ctx.fill();
      // coloured bounce light on the knob's lower edge, from the lit groove
      g = ctx.createLinearGradient(0, ky0, 0, ky0 + kh);
      g.addColorStop(0.55, alpha(accent, 0));
      g.addColorStop(1, alpha(mix(accent, '#ffffff', 0.3), 0.55 * on));
      ctx.fillStyle = g;
      ctx.fill();
      g = ctx.createLinearGradient(0, ky0, 0, ky0 + kh);
      g.addColorStop(0, alpha('#ffffff', 0.9));
      g.addColorStop(0.5, alpha('#ffffff', 0.1));
      g.addColorStop(1, alpha('#ffffff', 0.25));
      ctx.strokeStyle = g;
      ctx.lineWidth = w * 0.009;
      ctx.stroke();
      // specular hotspot
      blob(ctx, kx0 + kw * 0.36, ky0 + kh * 0.28, kw * 0.26, kh * 0.14, '#ffffff', 0.85);
    },
  },
  'SigToggleSwitch',
);

export const sigToggleSwitchMeta: LoaderMeta = {
  id: 'sig-toggle-switch',
  name: 'Toggle Switch',
  category: 'signature',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A glossy knob slides across a glass toggle with a jelly stretch as the groove floods with light.',
  tags: ['toggle', 'switch', 'glossy', 'spring', 'ui'],
  component: SigToggleSwitch,
};
