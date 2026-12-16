import { createCanvasLoader, clamp, fract, easeInOutCubic, type LoaderMeta } from '../../lib';
import { easeOutBack } from './_utils';
import { contactShadow, glossy, glow } from './_material';

const BEAT = 1.0;

/** A glossy gel bead stretches into a capsule, wobbles back into a bead, and turns a quarter to stretch the other way. */
export const PillMorph = createCanvasLoader(
  {
    draw: ({ ctx, t, w, accent }) => {
      const sc = w / 100, cx = 50 * sc, cy = 47 * sc;
      const b = t / BEAT;
      const k = Math.floor(b);
      const p = fract(b);
      const grow = easeInOutCubic(clamp(p / 0.4));
      const shrink = easeOutBack(clamp((p - 0.42) / 0.45), 2.2);
      const stretch = grow * (1 - shrink); // may dip below 0 → bead squashes across the axis (jelly wobble)
      const rot = ((k + easeInOutCubic(clamp((p - 0.3) / 0.6))) * Math.PI) / 2 + Math.PI / 4;
      const r = 15 * sc;
      const L = r * 2 + 44 * sc * Math.max(0, stretch);
      // overshoot past round (stretch < 0) bulges the bead across its axis: a jelly wobble
      const thick = 2 * r * (1 - 0.18 * Math.max(0, stretch) - 0.6 * Math.min(0, stretch));
      const long = L + Math.min(0, stretch) * 2 * r * 0.8;
      contactShadow(ctx, cx, 88 * sc, (18 + 16 * Math.max(0, stretch)) * sc, 4 * sc, 0.32);
      glow(ctx, cx, cy, (24 + 18 * Math.max(0, stretch)) * sc, accent, 0.25 + 0.2 * Math.max(0, stretch));
      const build = () => {
        ctx.beginPath();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.roundRect(-long / 2, -thick / 2, long, thick, thick / 2);
        ctx.restore();
      };
      const half = Math.max(long, thick) / 2;
      glossy(ctx, build, cx - half * 0.8, cy - half * 0.8, half * 1.6, half * 1.6, accent, { spec: 0.6, rim: 0.6, depth: 0.42, lift: 0.42 });
    },
  },
  'PillMorph',
);

export const pillMorphMeta: LoaderMeta = {
  id: 'geo-pill-morph',
  name: 'Pill Morph',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy gel bead stretches into a capsule, wobbles back into a bead and turns to stretch the other way.',
  tags: ['capsule', 'pill', 'stretch', 'jelly'],
  component: PillMorph,
};
