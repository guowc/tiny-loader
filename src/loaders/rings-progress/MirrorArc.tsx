import { createCanvasLoader, clamp, easeInOutCubic, fract, type LoaderMeta } from '../../lib';
import { glow, groove, ringArc, shade, tint, turn } from './_material';

const P = 1.9;

/** A bead blooms both ways into a closed glossy ring, pops, then drains away to the opposite pole. */
export const MirrorArc = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.35, lw = w * 0.11;
      const k = Math.floor(t / P), p = fract(t / P);
      const pole = k * 0.5 + t * 0.04;
      const grow = easeInOutCubic(clamp(p / 0.46));
      const drain = easeInOutCubic(clamp((p - 0.54) / 0.46));
      let c: number, len: number;
      if (p < 0.5) { c = pole; len = grow; } else { c = pole + 0.5; len = 1 - drain; }
      const x = clamp((p - 0.44) / 0.3);
      const s = 1 + 0.06 * Math.sin(2 * Math.PI * x) * Math.exp(-2.5 * x);
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.translate(-cx, -cy);
      const full = clamp((len - 0.85) / 0.15);
      glow(ctx, cx, cy, R * 1.4, accent, 0.18 * full);
      groove(ctx, cx, cy, R, lw, color, 0.1);
      // symmetric material: deep at the origin pole, bright toward both growing ends
      ringArc(ctx, cx, cy, R, lw, turn(c - len / 2), turn(c + len / 2), {
        tail: accent,
        head: accent,
        stops: [[0, tint(accent, 0.45)], [0.5, shade(accent, 0.2)], [1, tint(accent, 0.45)]],
        anchor: 'center',
        glowA: 0.45,
        glowC: accent,
        spec: 0.5,
      });
    },
  },
  'MirrorArc',
);

export const mirrorArcMeta: LoaderMeta = {
  id: 'mirror-arc',
  name: 'Mirror Arc',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A bead blooms both ways into a closed glossy ring, pops, then drains away to the opposite pole.',
  tags: ['spinner', 'symmetric', 'bloom', 'ring'],
  component: MirrorArc,
};
