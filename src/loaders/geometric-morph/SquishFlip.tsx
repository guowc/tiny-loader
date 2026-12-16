import { createCanvasLoader, clamp, fract, easeInOutCubic, type LoaderMeta } from '../../lib';
import { contactShadow, glossy, glow } from './_material';

const P = 1.3;

/** A squishy rounded tile crouches, hops and flips over to its other colour, landing with a soft squash. */
export const SquishFlip = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const sc = w / 100, cx = 50 * sc, floor = 80 * sc, S = 40 * sc;
      const k = Math.floor(t / P), p = fract(t / P);
      // crouch → jump (flip in the air) → land squash → settle
      const crouch = Math.sin(Math.PI * clamp(p / 0.2));
      const air = clamp((p - 0.16) / 0.5);
      const hgt = 4 * air * (1 - air) * 26 * sc;
      const flip = easeInOutCubic(air) * Math.PI;
      const lp = clamp((p - 0.66) / 0.34);
      const land = Math.sin(Math.PI * Math.min(1, lp * 1.6)) * Math.exp(-3 * lp);
      const sq = 0.16 * crouch * (air <= 0 ? 1 : 0) + 0.2 * land;
      const stretchAir = 0.08 * Math.sin(Math.PI * air);
      const sx = 1 + sq - stretchAir * 0.5, sy = 1 - sq + stretchAir;
      const cs = Math.cos(flip);
      const faceUp = cs >= 0;
      const cols = [color, accent];
      const c = faceUp ? cols[k % 2] : cols[(k + 1) % 2];
      const vis = Math.max(0.08, Math.abs(cs));
      const hgtN = hgt / (26 * sc);
      contactShadow(ctx, cx, floor + 3 * sc, S * (0.65 - 0.25 * hgtN) * sx, 4 * sc, 0.4 - 0.2 * hgtN);
      glow(ctx, cx, floor - S / 2 - hgt, 36 * sc, accent, 0.15 + 0.25 * Math.sin(Math.PI * air));
      const h = S * sy;
      const ccy = floor - h / 2 - hgt;
      const build = () => {
        ctx.beginPath();
        ctx.save();
        ctx.translate(cx, ccy);
        ctx.scale(sx, vis * sy);
        ctx.roundRect(-S / 2, -S / 2, S, S, S * 0.3);
        ctx.restore();
      };
      const bw = S * sx, bh = S * sy * vis;
      // the face turning away gets darker
      glossy(ctx, build, cx - bw / 2, ccy - bh / 2, bw, bh, c, { spec: 0.2 + 0.4 * vis, rim: 0.6, depth: 0.35 + 0.35 * (1 - vis), lift: 0.15 + 0.3 * vis });
    },
  },
  'SquishFlip',
);

export const squishFlipMeta: LoaderMeta = {
  id: 'geo-squish-flip',
  name: 'Squish Flip',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A squishy rounded tile crouches, hops and flips over to its other colour, landing with a soft squash.',
  tags: ['tile', 'flip', 'squash', 'hop'],
  component: SquishFlip,
};
