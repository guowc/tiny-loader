import { createCanvasLoader, clamp, easeInOutSine, fract, type LoaderMeta } from '../../lib';
import { contactShadow, glow, ringArc, shade, sphere, tint, turn } from './_material';

const P = 1.6, GAP = 0.13, WIN = 0.14, HOP = 0.11;

/** A glossy ring with a travelling notch; the bead riding on top hops over the gap with a squash and stretch. */
export const HopRing = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w * 0.59, R = w * 0.31, lw = w * 0.085, br = w * 0.062;
      const k = Math.floor(t / P), p = fract(t / P);
      const g = k + 0.5 + easeInOutSine(p);
      const d = fract(g + 0.5) - 0.5;
      const uu = (d + WIN) / (2 * WIN);
      const u = clamp(uu);
      const air = u > 0 && u < 1;
      const hgt = HOP * w * 4 * u * (1 - u);
      const land = Math.max(Math.exp(-Math.pow(uu / 0.09, 2)), Math.exp(-Math.pow((1 - uu) / 0.09, 2)));
      const sx = air ? 1 - 0.08 * Math.sin(Math.PI * u) + 0.18 * land : 1 + 0.18 * land;
      const sy = air ? 1 + 0.1 * Math.sin(Math.PI * u) - 0.2 * land : 1 - 0.2 * land;
      const top = cy - R - lw / 2; // ring surface under the bead
      ringArc(ctx, cx, cy, R, lw, turn(g + GAP / 2), turn(g + 1 - GAP / 2), {
        tail: color,
        head: color,
        stops: [[0, shade(color, 0.3)], [0.5, tint(color, 0.15)], [1, shade(color, 0.3)]],
        spec: 0.55,
      });
      // shadow on the ring under the bead (hidden while the gap passes beneath)
      const over = clamp(Math.abs(d) / (GAP * 0.5) - 0.6);
      contactShadow(ctx, cx, top + lw * 0.1, br * (1.25 - 0.4 * (hgt / (HOP * w))), br * 0.4, 0.4 * over * (1 - 0.6 * (hgt / (HOP * w))));
      const by = top - br * sy - hgt;
      glow(ctx, cx, by, br * 2.1, accent, 0.45 + 0.35 * Math.sin(Math.PI * u));
      ctx.save();
      ctx.translate(cx, top - hgt);
      ctx.scale(sx, sy);
      sphere(ctx, 0, -br, br, accent, 0.75);
      ctx.restore();
    },
  },
  'HopRing',
);

export const hopRingMeta: LoaderMeta = {
  id: 'hop-ring',
  name: 'Hop Ring',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A notch travels round a glossy ring and the bead riding on top hops over it with a squash and stretch.',
  tags: ['spinner', 'ring', 'bounce', 'character'],
  component: HopRing,
};
