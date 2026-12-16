import { createCanvasLoader, fract, mix, type LoaderMeta } from '../../lib';
import { easeOutBack, win } from './_utils';
import { contactShadow, glossy, glow } from './_material';

const BEAT = 1.0;
const SIZES = [66, 46, 26];
const RAD = [16, 11.5, 7];
const DELAY = [0, 0.1, 0.2];

/** Three stacked glossy tiles whip quarter turns in a staggered cascade, each overshooting into place. */
export const StaggerSquares = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const sc = w / 100, cx = 50 * sc, cy = 48 * sc;
      const b = t / BEAT;
      const k = Math.floor(b);
      const p = fract(b);
      contactShadow(ctx, cx, 90 * sc, 30 * sc, 4 * sc, 0.3);
      glow(ctx, cx, cy, 30 * sc, accent, 0.25 + 0.2 * Math.sin(Math.PI * win(p, 0.2, 0.55)));
      SIZES.forEach((S, i) => {
        const e = easeOutBack(win(p, DELAY[i], 0.55), 2.1);
        const rot = ((k + e) * Math.PI) / 2 * (i === 1 ? -1 : 1);
        const pulse = 1 + 0.05 * Math.sin(Math.PI * win(p, DELAY[i], 0.55));
        const s = S * sc * pulse;
        const tile = (ox = 0, oy = 0) => () => {
          ctx.beginPath();
          ctx.save();
          ctx.translate(cx + ox, cy + oy);
          ctx.rotate(rot);
          ctx.roundRect(-s / 2, -s / 2, s, s, RAD[i] * sc * pulse);
          ctx.restore();
        };
        if (i > 0) {
          ctx.save();
          ctx.filter = `blur(${(2.4 * sc).toFixed(2)}px)`;
          tile(1 * sc, 2.4 * sc)();
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.fill();
          ctx.restore();
        }
        const H = s * 0.72;
        const c = i === 2 ? accent : mix(color, accent, i === 0 ? 0.5 : 0.7);
        ctx.globalAlpha = i === 0 ? 0.3 : i === 1 ? 0.62 : 1;
        glossy(ctx, tile(), cx - H, cy - H, 2 * H, 2 * H, c, { spec: i === 2 ? 0.6 : 0.4, rim: 0.6, depth: 0.5, lift: 0.3, rimW: 0.9 * sc });
        ctx.globalAlpha = 1;
      });
    },
  },
  'StaggerSquares',
);

export const staggerSquaresMeta: LoaderMeta = {
  id: 'geo-stagger-squares',
  name: 'Stagger Squares',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three stacked glossy tiles whip quarter turns in a staggered cascade, each overshooting into place.',
  tags: ['squares', 'nested', 'stagger', 'rotate'],
  component: StaggerSquares,
};
