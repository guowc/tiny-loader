import { createCanvasLoader, clamp, mix, type LoaderMeta, type Vec3 } from '../../lib';
import { box, drawFaces, glow, reflect, rotAxis, shadow, spring, type Face } from './_solid';
import { rotXYZ } from './_utils';

const STEP = 0.62;
const AX: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
// R U R' U' — six repeats return the cube to solved, so the loop is seamless
type Move = { axis: 0 | 1 | 2; layer: 1 | -1; dir: 1 | -1 };
const SEQ: Move[] = [
  { axis: 0, layer: 1, dir: 1 },
  { axis: 1, layer: -1, dir: 1 },
  { axis: 0, layer: 1, dir: -1 },
  { axis: 1, layer: -1, dir: -1 },
];
const CYCLE = SEQ.length * 6;
type Cubie = { p: Vec3; m: Vec3[]; home: Vec3 };
const solved = (): Cubie[] => {
  const out: Cubie[] = [];
  for (let i = 0; i < 8; i++) {
    const p: Vec3 = [i & 1 ? 0.5 : -0.5, i & 2 ? 0.5 : -0.5, i & 4 ? 0.5 : -0.5];
    out.push({ p, m: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], home: p });
  }
  return out;
};
const round = (v: Vec3): Vec3 => [Math.round(v[0] * 2) / 2, Math.round(v[1] * 2) / 2, Math.round(v[2] * 2) / 2];
const turn = (c: Cubie, mv: Move, a: number, snap: boolean): Cubie => {
  if (Math.sign(c.p[mv.axis]) !== mv.layer) return c;
  const k = AX[mv.axis], ang = (mv.dir * Math.PI) / 2 * a;
  const p = rotAxis(c.p, k, ang), m = c.m.map((v) => rotAxis(v, k, ang));
  return snap ? { p: round(p), m: m.map((v) => v.map(Math.round) as Vec3), home: c.home } : { p, m, home: c.home };
};

/** A 2×2 cube turning its layers in crisp quarter twists; the accent top scrambles and comes home. */
export const CubeTwist = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const step = Math.floor(t / STEP), f = t / STEP - step;
      const n = ((step % CYCLE) + CYCLE) % CYCLE;
      let cubes = solved();
      for (let i = 0; i < n; i++) cubes = cubes.map((c) => turn(c, SEQ[i % SEQ.length], 1, true));
      const e = spring(clamp(f / 0.7), 6, 2.3);
      const mv = SEQ[n % SEQ.length];
      cubes = cubes.map((c) => turn(c, mv, e, false));
      const cx = w / 2, cy = w * 0.47, R = w * 0.255;
      const view = (p: Vec3) => rotXYZ(p, 0.58, 0.72 + 0.12 * Math.sin(t * 0.7));
      const body = mix('#000', color, 0.3);
      const list = cubes.map((c) => {
        const tf = (q: Vec3) => {
          const x: Vec3 = [
            c.p[0] + c.m[0][0] * q[0] + c.m[1][0] * q[1] + c.m[2][0] * q[2],
            c.p[1] + c.m[0][1] * q[0] + c.m[1][1] * q[1] + c.m[2][1] * q[2],
            c.p[2] + c.m[0][2] * q[0] + c.m[1][2] * q[1] + c.m[2][2] * q[2],
          ];
          return view(x);
        };
        const faces: Face[] = box(0.47, 0.47, 0.47, tf, body);
        // box face order: -z, +z, -y, +y, -x, +x  → stickers on the cubie's outer (home) faces
        const outer = [c.home[2] < 0, c.home[2] > 0, c.home[1] < 0, c.home[1] > 0, c.home[0] < 0, c.home[0] > 0];
        faces.forEach((fc, i) => {
          if (!outer[i]) return;
          fc.tint = i === 2 ? accent : color;
          if (i === 2) fc.emit = 0.2;
        });
        return { z: view(c.p)[2], faces };
      });
      list.sort((a, b) => b.z - a.z);
      const floor = w * 0.9;
      shadow(ctx, cx, floor, R * 1.35, R * 0.18, 0.5);
      glow(ctx, cx, floor, R * 1.4, accent, 0.25, 1, 0.16);
      glow(ctx, cx, cy, R * 1.6, accent, 0.12 + 0.18 * Math.sin(Math.PI * clamp(f / 0.7)));
      const paint = (g: CanvasRenderingContext2D) => {
        for (const c of list) drawFaces(g, c.faces, cx, cy, R, 4.5, { lw: Math.max(0.8, w * 0.012), edge: '#000', spec: 0.55, amb: 0.42 });
      };
      reflect(ctx, w, floor, 0.16, paint, 0.1);
      paint(ctx);
    },
  },
  'CubeTwist',
);

export const cubeTwistMeta: LoaderMeta = {
  id: 'cube-twist',
  name: 'Cube Twist',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A 2×2 puzzle cube twists its layers in crisp quarter turns, scrambling and solving its top.',
  tags: ['cube', 'puzzle', 'twist', 'layers'],
  component: CubeTwist,
};
