import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';

const TRAIL = 40;

/** A bright dot orbits a faint ring with a surging pace, leaving a tapered fading trail. */
export const OrbitTrailRing = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.36;
      const ang = (tt: number) => TAU * (tt / 1.6) - 0.55 * Math.sin(TAU * (tt / 1.6)) - Math.PI / 2;
      ctx.lineWidth = Math.max(1, w * 0.02);
      ctx.strokeStyle = alpha(color, 0.1);
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();
      // trail sampled in time so it stretches when fast and bunches when slow
      ctx.lineCap = 'round';
      for (let i = TRAIL; i > 0; i--) {
        const a0 = ang(t - (i / TRAIL) * 0.55), a1 = ang(t - ((i - 1) / TRAIL) * 0.55);
        const k = 1 - i / TRAIL;
        ctx.strokeStyle = mix(accent, color, k * k, k * 0.9);
        ctx.lineWidth = w * (0.012 + 0.05 * k);
        ctx.beginPath();
        ctx.arc(cx, cy, R, a0, a1 + (a1 < a0 ? TAU : 0));
        ctx.stroke();
      }
      const a = ang(t);
      const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      const g = ctx.createRadialGradient(x, y, 0, x, y, w * 0.14);
      g.addColorStop(0, alpha(accent, 0.6));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, w * 0.14, 0, TAU);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, w * 0.038, 0, TAU);
      ctx.fill();
    },
  },
  'OrbitTrailRing',
);

export const orbitTrailRingMeta: LoaderMeta = {
  id: 'orbit-trail-ring',
  name: 'Orbit Trail Ring',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glowing dot surges around a ring, leaving a tapered fading trail.',
  tags: ['orbit', 'trail', 'dot', 'ring'],
  component: OrbitTrailRing,
};
