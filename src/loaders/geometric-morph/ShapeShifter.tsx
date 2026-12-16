import { createCanvasLoader, TAU, lerp, fract, easeInOutCubic, type LoaderMeta } from '../../lib';
import { polyRadius, easeOutBack, win } from './_utils';
import { contactShadow, glossy, glow } from './_material';

const N = 72;
const STAGE = 1.15;
// circle → triangle → square → circle; size factors equalise visual weight
const SHAPES: [number, number][] = [[0, 0.86], [3, 1.12], [4, 0.98]];

/** One glossy gel shape snaps circle → triangle → square with a springy twist each beat. */
export const ShapeShifter = createCanvasLoader(
  {
    draw: ({ ctx, t, w, accent }) => {
      const sc = w / 100;
      const s = t / STAGE;
      const k = Math.floor(s);
      const p = fract(s);
      const m = easeInOutCubic(win(p, 0.3, 0.55));
      const spin = easeOutBack(win(p, 0.28, 0.66), 2.2);
      const [ka, sa] = SHAPES[k % 3];
      const [kb, sb] = SHAPES[(k + 1) % 3];
      const rot = (k + spin) * (TAU / 3);
      const lp = win(p, 0.62, 0.38);
      const land = Math.sin(Math.PI * lp) * (1 - lp);
      const sx = 1 + 0.07 * land, sy = 1 - 0.07 * land;
      const cx = 50 * sc, cy = 47 * sc, Rr = 30 * sc;
      contactShadow(ctx, cx, 88 * sc, 26 * sc * sx, 4.5 * sc, 0.32);
      glow(ctx, cx, cy, 44 * sc, accent, 0.18 + 0.2 * Math.sin(Math.PI * m));
      const build = () => {
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          const th = (i / N) * TAU;
          const r = Rr * lerp(polyRadius(ka, th) * sa, polyRadius(kb, th) * sb, m);
          const x = cx + Math.cos(th + rot) * r * sx, y = cy + Rr * (1 - sy) + Math.sin(th + rot) * r * sy;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.closePath();
      };
      ctx.lineJoin = 'round';
      glossy(ctx, build, cx - Rr, cy - Rr, 2 * Rr, 2 * Rr, accent, { spec: 0.55, rim: 0.55, depth: 0.42, lift: 0.4 });
    },
  },
  'ShapeShifter',
);

export const shapeShifterMeta: LoaderMeta = {
  id: 'geo-shape-shifter',
  name: 'Shape Shifter',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'One glossy gel shape snaps from circle to triangle to square with a springy twist each beat.',
  tags: ['morph', 'polygon', 'circle', 'overshoot'],
  component: ShapeShifter,
};
