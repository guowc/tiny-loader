import { createCanvasLoader, fract, easeInOutCubic, type LoaderMeta } from '../../lib';
import { win } from './_utils';
import { contactShadow, glossy, glow } from './_material';

const BEAT = 0.85;

/** A glossy rounded tile rolls corner over corner in place, lifting off its shadow and squashing softly on every landing. */
export const RollingSquare = createCanvasLoader(
  {
    draw: ({ ctx, t, w, accent }) => {
      const s = w * 0.4;
      const floor = w * 0.78;
      const p = fract(t / BEAT);
      const e = easeInOutCubic(win(p, 0, 0.72));
      const land = win(p, 0.72, 0.28);
      const squash = Math.sin(Math.PI * land) * (1 - land) * 0.16;
      const th = (Math.PI / 2) * e;
      const camX = s * e;
      const pivotX = w / 2 + s / 2 - camX;
      const lift = Math.sin(2 * th); // 0 flat → 1 balanced on the corner
      contactShadow(ctx, w / 2, floor + w * 0.02, s * (0.72 - 0.2 * lift + 0.1 * squash), w * 0.035, 0.38 - 0.12 * lift);
      glow(ctx, w / 2, floor - s * 0.55, s * 1.15, accent, 0.18 + 0.12 * lift);
      const build = () => {
        ctx.beginPath();
        ctx.save();
        ctx.translate(pivotX, floor);
        ctx.scale(1 + squash, 1 - squash);
        ctx.rotate(th);
        ctx.roundRect(-s, -s, s, s, s * 0.24);
        ctx.restore();
      };
      // world-space bounding box of the tile centre ± half diagonal
      const half = s * 0.72;
      const ccx = w / 2, ccy = floor - s / 2 - (s * 0.207) * lift;
      glossy(ctx, build, ccx - half, ccy - half, 2 * half, 2 * half, accent, { spec: 0.55, rim: 0.6, depth: 0.45, lift: 0.42 });
    },
  },
  'RollingSquare',
);

export const rollingSquareMeta: LoaderMeta = {
  id: 'geo-rolling-square',
  name: 'Rolling Square',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy rounded tile rolls corner over corner off its soft shadow, squashing gently on every landing.',
  tags: ['square', 'roll', 'pivot', 'squash'],
  component: RollingSquare,
};
