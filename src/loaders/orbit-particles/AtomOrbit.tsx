import { createCanvasLoader, alpha, mix, rotX, rotZ, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { disc, glow } from './_utils';

const P = 1.7; // seconds per electron revolution
const SEG = 48;

/** Three electrons sweep tilted shells around a glowing nucleus, diving behind it with true depth. */
export const AtomOrbit = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.36;
      const pt = (o: number, a: number): Vec3 => rotZ(rotX([Math.cos(a), Math.sin(a), 0], 1.2), o * (TAU / 3) + 0.3);
      // eased angular speed: quicker on the near side, lingering at the tips (feels like perspective inertia)
      const ang = (o: number, tt: number) => {
        const u = tt / P + o / 3;
        return TAU * u + 0.28 * Math.sin(TAU * u * 2);
      };
      const lw = w * 0.016;
      ctx.lineCap = 'butt';

      const pass = (front: boolean) => {
        for (let o = 0; o < 3; o++) {
          const ea = ang(o, t);
          // shell
          for (let i = 0; i < SEG; i++) {
            const a0 = (i / SEG) * TAU, a1 = ((i + 1) / SEG) * TAU;
            const p0 = pt(o, a0), p1 = pt(o, a1);
            if ((p0[2] + p1[2] > 0) !== front) continue;
            // how far behind the electron this segment sits (trail)
            const d = (((ea - a0) % TAU) + TAU) % TAU;
            const tr = d < 2.2 ? Math.pow(1 - d / 2.2, 2) : 0;
            const depth = 0.75 + 0.25 * ((p0[2] + 1) / 2);
            ctx.strokeStyle = tr > 0.02 ? mix(color, accent, 0.4 + 0.6 * tr, (0.12 + 0.75 * tr) * depth) : alpha(color, 0.12 * depth);
            ctx.lineWidth = lw * (1 + 1.4 * tr) * depth;
            ctx.beginPath();
            ctx.moveTo(cx + p0[0] * R, cy + p0[1] * R);
            ctx.lineTo(cx + p1[0] * R, cy + p1[1] * R);
            ctx.stroke();
          }
          const e = pt(o, ea);
          if (e[2] > 0 !== front) continue;
          const s = 0.78 + 0.22 * ((e[2] + 1) / 2);
          const x = cx + e[0] * R, y = cy + e[1] * R;
          glow(ctx, x, y, w * 0.11 * s, accent, 0.55 * s);
          disc(ctx, x, y, w * 0.042 * s, mix(color, '#ffffff', 0.5, 0.55 + 0.45 * s));
        }
      };

      pass(false);
      // nucleus: breathes once per revolution
      const br = 0.5 + 0.5 * Math.cos((TAU * t) / P);
      glow(ctx, cx, cy, w * (0.2 + 0.03 * br), accent, 0.5 + 0.15 * br);
      const g = ctx.createRadialGradient(cx - w * 0.025, cy - w * 0.025, 0, cx, cy, w * 0.085);
      g.addColorStop(0, mix(accent, '#ffffff', 0.55));
      g.addColorStop(1, accent);
      disc(ctx, cx, cy, w * (0.075 + 0.006 * br), g);
      pass(true);
    },
  },
  'AtomOrbit',
);

export const atomOrbitMeta: LoaderMeta = {
  id: 'atom-orbit',
  name: 'Atom Orbit',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Three electrons sweep tilted shells around a glowing nucleus, diving behind it with true depth.',
  tags: ['atom', 'electron', 'orbit', '3d', 'nucleus'],
  component: AtomOrbit,
};
