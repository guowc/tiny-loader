import { createCanvasLoader, alpha, mix, rotX, rotZ, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { glow, sphere } from './_utils';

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
      const lw = w * 0.028;
      ctx.lineCap = 'butt';

      const pass = (front: boolean) => {
        for (let o = 0; o < 3; o++) {
          const ea = ang(o, t);
          // shell: one continuous soft band per half (no seams)
          ctx.lineCap = 'butt';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = alpha(color, front ? 0.11 : 0.07);
          ctx.lineWidth = lw;
          ctx.beginPath();
          let pen = false;
          for (let i = 0; i <= SEG; i++) {
            const a0 = (i / SEG) * TAU;
            const p0 = pt(o, a0), p1 = pt(o, a0 + TAU / SEG);
            const vis = (p0[2] + p1[2] > 0) === front;
            if (vis) {
              if (!pen) ctx.moveTo(cx + p0[0] * R, cy + p0[1] * R);
              ctx.lineTo(cx + p1[0] * R, cy + p1[1] * R);
            }
            pen = vis;
          }
          ctx.stroke();
          // gradient tail behind the electron, drawn in a few chunks so it fades head -> tail
          ctx.lineCap = 'round';
          const CH = 7, SPAN = 2.0;
          for (let c = 0; c < CH; c++) {
            const k = 1 - c / CH; // 1 at head
            const aS = ea - (SPAN * (c + 1)) / CH, aE = ea - (SPAN * c) / CH;
            const mid = pt(o, (aS + aE) / 2);
            if ((mid[2] > 0) !== front) continue;
            const depth = 0.75 + 0.25 * ((mid[2] + 1) / 2);
            ctx.strokeStyle = mix(color, accent, 0.4 + 0.6 * k, 0.75 * k * k * depth);
            ctx.lineWidth = lw * (0.7 + 0.5 * k) * depth;
            ctx.beginPath();
            for (let j = 0; j <= 4; j++) {
              const q = pt(o, aS + ((aE - aS) * j) / 4);
              if (j) ctx.lineTo(cx + q[0] * R, cy + q[1] * R);
              else ctx.moveTo(cx + q[0] * R, cy + q[1] * R);
            }
            ctx.stroke();
          }
          const e = pt(o, ea);
          if (e[2] > 0 !== front) continue;
          const s = 0.78 + 0.22 * ((e[2] + 1) / 2);
          const x = cx + e[0] * R, y = cy + e[1] * R;
          glow(ctx, x, y, w * 0.12 * s, accent, 0.5 * s);
          sphere(ctx, x, y, w * 0.048 * s, mix(color, accent, 0.25), { a: 0.6 + 0.4 * s });
        }
      };

      pass(false);
      // nucleus: breathes once per revolution
      const br = 0.5 + 0.5 * Math.cos((TAU * t) / P);
      glow(ctx, cx, cy, w * (0.21 + 0.03 * br), accent, 0.45 + 0.15 * br);
      sphere(ctx, cx, cy, w * (0.09 + 0.006 * br), accent, { spec: 0.7 });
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
