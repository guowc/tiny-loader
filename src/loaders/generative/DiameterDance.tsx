import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { dot, glow } from './_utils';

const N = 8;

/** Eight dots glide straight along eight diameters, yet together they form a circle rolling inside the ring. */
export const DiameterDance = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2;
      const R = w * 0.37;
      const ph = t * 2.2;
      glow(ctx, cx, cy, w * 0.46, accent, 0.14);
      ctx.lineCap = 'round';
      // outer ring + diameters
      ctx.lineWidth = Math.max(1, w * 0.02);
      ctx.strokeStyle = alpha(color, 0.16);
      ctx.beginPath();
      ctx.arc(cx, cy, R + w * 0.035, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = Math.max(0.8, w * 0.012);
      ctx.strokeStyle = alpha(color, 0.09);
      for (let i = 0; i < N; i++) {
        const a = (i * Math.PI) / N;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * R, cy - Math.sin(a) * R);
        ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
        ctx.stroke();
      }
      // the rolling circle they form (radius R/2, centre orbiting at R/2)
      const rcX = cx + Math.cos(ph) * R * 0.5, rcY = cy + Math.sin(ph) * R * 0.5;
      glow(ctx, rcX, rcY, R * 0.75, accent, 0.22);
      ctx.lineWidth = Math.max(1, w * 0.016);
      ctx.strokeStyle = alpha(accent, 0.5);
      ctx.beginPath();
      ctx.arc(rcX, rcY, R * 0.5, 0, TAU);
      ctx.stroke();
      for (let i = 0; i < N; i++) {
        const a = (i * Math.PI) / N;
        const s = Math.cos(ph - a);
        const x = cx + Math.cos(a) * R * s, y = cy + Math.sin(a) * R * s;
        const rim = s * s; // brightest at the ends of its diameter
        glow(ctx, x, y, w * 0.07, accent, 0.35 * rim);
        dot(ctx, x, y, w * (0.03 + 0.008 * rim), mix(color, accent, rim * 0.75));
      }
    },
  },
  'DiameterDance',
);

export const diameterDanceMeta: LoaderMeta = {
  id: 'diameter-dance',
  name: 'Diameter Dance',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Eight dots glide along eight diameters yet together form a circle rolling inside the ring.',
  tags: ['tusi couple', 'illusion', 'harmonic', 'circle'],
  component: DiameterDance,
};
