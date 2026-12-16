import { createCanvasLoader, alpha, mix, clamp, fract, TAU, type LoaderMeta } from '../../lib';
import { easeOutBack, glow } from './_utils';
import { contact, ringGroove, shade, sphere, tint } from './_material';

const STEP = 0.8; // seconds per click
const TURN = TAU / 6;
const RK = 25, RG = 35, GT = 7;

/** Dial angle at time t: eased sixth-turn clicks with springy overshoot. */
const angleAt = (t: number) => {
  const s = t / STEP;
  const k = Math.floor(s), f = s - k;
  return (k + easeOutBack(clamp(f / 0.55), 2.1)) * TURN - Math.PI / 2;
};

/** A machined focus dial clicks round in sixth-turns; a glowing comet in its groove stretches with each turn and settles. */
export const FocusDial = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const u = w / 100;
      const cx = 50 * u, cy = 49 * u;
      const a = angleAt(t);
      const lag = angleAt(t - 0.16);
      const f = fract(t / STEP);
      const kick = Math.sin(Math.PI * clamp(f / 0.6));

      // groove ring + comet tail between the lagging angle and the head
      ringGroove(ctx, cx, cy, RG * u, GT * u, color, 0.12);
      const tail = Math.max(0.35, a - lag + 0.35);
      const g = ctx.createConicGradient(a - tail, cx, cy);
      const span = tail / TAU;
      g.addColorStop(0, alpha(accent, 0));
      g.addColorStop(span * 0.7, alpha(accent, 0.75));
      g.addColorStop(span, mix(accent, '#ffffff', 0.35));
      g.addColorStop(Math.min(1, span + 0.001), alpha(accent, 0));
      g.addColorStop(1, alpha(accent, 0));
      ctx.lineCap = 'round';
      ctx.strokeStyle = g;
      ctx.lineWidth = GT * u * 0.72;
      ctx.beginPath();
      ctx.arc(cx, cy, RG * u, a - tail, a);
      ctx.stroke();
      const hx = cx + Math.cos(a) * RG * u, hy = cy + Math.sin(a) * RG * u;
      glow(ctx, hx, hy, 13 * u, accent, 0.4 + 0.35 * kick);

      // knob: contact shadow, domed machined body, fixed light sheen
      contact(ctx, cx + 1.5 * u, cy + 6 * u, RK * u * 1.08, RK * u * 0.95, 0.5);
      const R = RK * u;
      const body = ctx.createLinearGradient(cx - R, cy - R, cx + R * 0.6, cy + R);
      body.addColorStop(0, tint(color, 0.15));
      body.addColorStop(0.5, shade(color, 0.35));
      body.addColorStop(1, shade(color, 0.7));
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.fill();
      // machined face: brushed conic sheen (light fixed, does not rotate)
      const face = ctx.createConicGradient(-Math.PI / 4, cx, cy);
      face.addColorStop(0, 'rgba(255,255,255,0.22)');
      face.addColorStop(0.25, 'rgba(255,255,255,0.02)');
      face.addColorStop(0.5, 'rgba(255,255,255,0.16)');
      face.addColorStop(0.75, 'rgba(255,255,255,0.02)');
      face.addColorStop(1, 'rgba(255,255,255,0.22)');
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.8, 0, TAU);
      ctx.fill();
      // face bevel: dark lip under the sheen disc
      ctx.lineWidth = 1.4 * u;
      ctx.strokeStyle = alpha('#000000', 0.25);
      ctx.beginPath();
      ctx.arc(cx, cy + 0.5 * u, R * 0.8, 0, TAU);
      ctx.stroke();
      // rim light on the lit edge
      ctx.lineWidth = 1.5 * u;
      ctx.strokeStyle = alpha('#ffffff', 0.4);
      ctx.beginPath();
      ctx.arc(cx, cy, R - 0.9 * u, Math.PI * 1.0, Math.PI * 1.65);
      ctx.stroke();
      // indicator jewel turning with the dial
      const ir = 16 * u;
      const ix = cx + Math.cos(a) * ir, iy = cy + Math.sin(a) * ir;
      glow(ctx, ix, iy, 9 * u, accent, 0.5 + 0.3 * kick);
      sphere(ctx, ix, iy, 4.2 * u, accent, { spec: 0.75, light: 0.6 });
    },
  },
  'FocusDial',
);

export const focusDialMeta: LoaderMeta = {
  id: 'ai-focus-dial',
  name: 'Focus Dial',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A machined dial clicks round in springy sixth-turns while a glowing comet stretches in its groove.',
  tags: ['dial', 'knob', 'focus', 'tactile', 'ui'],
  component: FocusDial,
};
