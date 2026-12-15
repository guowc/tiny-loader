import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { disc, glow, trail } from './_utils';

const L = 4.8; // full loop: inner 4 turns, middle 2, outer 1
const PLANETS = [
  { r: 0.15, k: 4, s: 0.032 },
  { r: 0.27, k: 2, s: 0.04 },
  { r: 0.39, k: 1, s: 0.048 },
];

/** A tiny orrery: three planets at 4:2:1 resonance line up with the sun, and the alignment flashes a beam. */
export const OrreryAlign = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2;
      const ang = (k: number, tt: number) => -Math.PI / 2 + (TAU * k * tt) / L;
      const a = PLANETS.map((p) => ang(p.k, t));
      // collinearity through the sun (opposition counts too)
      const align = Math.pow(Math.abs(Math.cos(a[0] - a[1]) * Math.cos(a[1] - a[2])), 60);

      ctx.lineWidth = w * 0.01;
      for (const p of PLANETS) {
        ctx.strokeStyle = alpha(color, 0.1);
        ctx.beginPath();
        ctx.arc(cx, cy, p.r * w, 0, TAU);
        ctx.stroke();
      }
      if (align > 0.01) {
        const dx = Math.cos(a[2]), dy = Math.sin(a[2]);
        const L2 = w * 0.44;
        const g = ctx.createLinearGradient(cx - dx * L2, cy - dy * L2, cx + dx * L2, cy + dy * L2);
        g.addColorStop(0, alpha(accent, 0));
        g.addColorStop(0.5, alpha(accent, 0.55 * align));
        g.addColorStop(1, alpha(accent, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = w * 0.035;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - dx * L2, cy - dy * L2);
        ctx.lineTo(cx + dx * L2, cy + dy * L2);
        ctx.stroke();
      }
      glow(ctx, cx, cy, w * (0.12 + 0.08 * align), accent, 0.5 + 0.4 * align);
      disc(ctx, cx, cy, w * (0.05 + 0.012 * align), mix(accent, '#ffffff', 0.35 + 0.4 * align));

      PLANETS.forEach((p) => {
        const pos = (tt: number): [number, number] => {
          const an = ang(p.k, tt);
          return [cx + Math.cos(an) * p.r * w, cy + Math.sin(an) * p.r * w];
        };
        trail(ctx, pos, t, (0.55 * L) / (p.k * 8), p.s * w * 1.6, mix(color, accent, 0.5), color, 18, 0.55);
        const [x, y] = pos(t);
        glow(ctx, x, y, p.s * w * 2.6, accent, 0.15 + 0.5 * align);
        disc(ctx, x, y, p.s * w, mix(color, mix(accent, '#ffffff', 0.3), 0.25 + 0.7 * align));
      });
    },
  },
  'OrreryAlign',
);

export const orreryAlignMeta: LoaderMeta = {
  id: 'orbit-orrery-align',
  name: 'Orrery Align',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three planets in 4:2:1 resonance line up with their sun, and each alignment flashes a beam.',
  tags: ['orrery', 'planets', 'resonance', 'alignment', 'solar'],
  component: OrreryAlign,
};
