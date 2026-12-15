import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { disc, glow, keplerE, trail } from './_utils';

const P = 2.4;
const E = 0.68;
const TILT = -0.42;

/** One planet on a true Kepler ellipse: it drifts at the far end, then whips round the sun in a bright slingshot. */
export const KeplerSlingshot = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const a = w * 0.34, b = a * Math.sqrt(1 - E * E);
      const ox = w / 2, oy = h / 2; // ellipse centre at box centre
      const ct = Math.cos(TILT), st = Math.sin(TILT);
      const place = (ex: number, ey: number): [number, number] => [ox + ex * ct - ey * st, oy + ex * st + ey * ct];
      const pos = (tt: number): [number, number] => {
        const Ea = keplerE(TAU * (tt / P), E);
        return place(a * Math.cos(Ea), b * Math.sin(Ea));
      };
      const [sx, sy] = place(a * E, 0); // sun at the focus

      // orbit guide
      ctx.strokeStyle = alpha(color, 0.1);
      ctx.lineWidth = w * 0.012;
      ctx.beginPath();
      ctx.ellipse(ox, oy, a, b, TILT, 0, TAU);
      ctx.stroke();

      const [px, py] = pos(t);
      const d = Math.hypot(px - sx, py - sy) / (a * (1 + E)); // 0.19 .. 1
      const near = Math.pow(1 - (d - (1 - E) / (1 + E)) / (1 - (1 - E) / (1 + E)), 3); // 1 at perihelion

      // sun flares as the planet swings past
      glow(ctx, sx, sy, w * (0.2 + 0.07 * near), accent, 0.45 + 0.35 * near);
      const sg = ctx.createRadialGradient(sx - w * 0.02, sy - w * 0.02, 0, sx, sy, w * 0.075);
      sg.addColorStop(0, mix(accent, '#ffffff', 0.6));
      sg.addColorStop(1, accent);
      disc(ctx, sx, sy, w * (0.068 + 0.008 * near), sg);

      // trail is a fixed slice of time, so it stretches into a whip at perihelion
      trail(ctx, pos, t, 0.34, w * 0.05, mix(color, accent, 0.35 + 0.5 * near), color, 30, 0.9);
      glow(ctx, px, py, w * 0.1, accent, 0.35 + 0.35 * near);
      disc(ctx, px, py, w * 0.045, mix(color, '#ffffff', 0.6));
    },
  },
  'KeplerSlingshot',
);

export const keplerSlingshotMeta: LoaderMeta = {
  id: 'orbit-kepler-slingshot',
  name: 'Kepler Slingshot',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A planet on a true Kepler ellipse drifts out far, then whips round its sun in a bright slingshot.',
  tags: ['kepler', 'ellipse', 'planet', 'sun', 'slingshot', 'orbit'],
  component: KeplerSlingshot,
};
