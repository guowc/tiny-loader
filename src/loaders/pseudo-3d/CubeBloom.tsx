import { createCanvasLoader, clamp, easeInOutCubic, fract, mix, type LoaderMeta, type Vec3 } from '../../lib';
import { ball, drawFaces, glow, rotAxis, shadow, spring, type Face } from './_solid';
import { rotXYZ } from './_utils';

const PERIOD = 3.6;
// four hinged sides: outward direction and hinge axis (along the bottom edge)
const SIDES: { n: Vec3; ax: Vec3 }[] = [
  { n: [0, 0, -1], ax: [1, 0, 0] },
  { n: [1, 0, 0], ax: [0, 0, 1] },
  { n: [0, 0, 1], ax: [-1, 0, 0] },
  { n: [-1, 0, 0], ax: [0, 0, -1] },
];

/** A cube whose sides fall open like petals while the lid lifts, revealing a glowing core, then closes. */
export const CubeBloom = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const f = fract(t / PERIOD);
      // open with a spring, hold, close with an ease
      const open = f < 0.5 ? spring(clamp((f - 0.06) / 0.4), 5, 2.2) : 1 - easeInOutCubic(clamp((f - 0.62) / 0.3));
      const cx = w / 2, cy = w * 0.54, R = w * 0.19;
      const ay = t * 0.55;
      const view = (p: Vec3) => rotXYZ(rotXYZ(p, 0, ay), 0.5, 0);
      const H = 0.8; // half size
      const faces: Face[] = [];
      const shell = mix(mix('#000', color, 0.35), accent, 0.25);
      for (const s of SIDES) {
        // side quad in local coords: hinge on the bottom edge (y = +H)
        const u: Vec3 = [s.ax[0], 0, s.ax[2]];
        const base: Vec3 = [s.n[0] * H, H, s.n[2] * H];
        const corners: Vec3[] = [
          [base[0] - u[0] * H, H, base[2] - u[2] * H],
          [base[0] + u[0] * H, H, base[2] + u[2] * H],
          [base[0] + u[0] * H, -H, base[2] + u[2] * H],
          [base[0] - u[0] * H, -H, base[2] - u[2] * H],
        ];
        const ang = open * 1.25;
        const hinge = (c: Vec3) => {
          const r = rotAxis([c[0] - base[0], c[1] - base[1], c[2] - base[2]], s.ax, ang);
          return view([r[0] + base[0], r[1] + base[1], r[2] + base[2]]);
        };
        const inner = hinge([base[0] - s.n[0], 0, base[2] - s.n[2]]);
        faces.push({ p: corners.map(hinge), tint: color, back: shell, two: true, o: inner });
      }
      const lift = open * 0.7;
      const tilt = open * 0.22;
      const lid: Vec3[] = [[-H, -H, -H], [H, -H, -H], [H, -H, H], [-H, -H, H]].map((c) =>
        view(rotAxis([c[0], c[1] - lift, c[2]], [1, 0, 0], tilt)) as Vec3,
      ) as Vec3[];
      faces.push({ p: lid, tint: color, back: shell, two: true, o: view([0, 9, 0]), bias: -0.2 });
      const floor: Vec3[] = [[-H, H, -H], [H, H, -H], [H, H, H], [-H, H, H]].map((c) => view(c as Vec3));
      faces.push({ p: floor, tint: shell, two: true, bias: 2 });
      // inner core: drawn between back faces and front faces by splitting the list
      const core = view([0, H * 0.25 - open * 0.25, 0]);
      const k = 4 / (4 + core[2]);
      const back = faces.filter((q) => q.p.reduce((a, p) => a + p[2], 0) / q.p.length > core[2]);
      const front = faces.filter((q) => !back.includes(q));
      shadow(ctx, cx, w * 0.86, R * (1.6 + 0.9 * open), R * 0.34, 0.45 - 0.15 * open);
      glow(ctx, cx, w * 0.86, R * 1.3, accent, 0.18 + 0.25 * open, 1, 0.22);
      drawFaces(ctx, back, cx, cy, R, 4, { lw: Math.max(0.6, w * 0.008), edge: color, amb: 0.42 });
      const x = cx + core[0] * R * k, y = cy + core[1] * R * k;
      glow(ctx, x, y, R * (0.6 + 1.1 * open), accent, 0.15 + 0.65 * open);
      ball(ctx, x, y, R * 0.42 * (0.55 + 0.45 * open) * k, accent, 0.6 + 0.4 * open);
      drawFaces(ctx, front, cx, cy, R, 4, { lw: Math.max(0.6, w * 0.008), edge: color, amb: 0.42 });
    },
  },
  'CubeBloom',
);

export const cubeBloomMeta: LoaderMeta = {
  id: 'cube-bloom',
  name: 'Cube Bloom',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A cube opens like a flower, lid lifting off a glowing core, then folds shut.',
  tags: ['cube', 'unfold', 'petals', 'glow'],
  component: CubeBloom,
};
