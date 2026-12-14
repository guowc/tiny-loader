import { fract, createCanvasLoader, alpha, mix, project, smoothstep, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { rotXYZ } from './_utils';

const N = 9;
const FOV = 4;
// cube faces as vertex-index quads (vertex i: x=bit0, y=bit1, z=bit2) + outward normal
const FACES: [number[], Vec3][] = [
  [[0, 2, 6, 4], [-1, 0, 0]],
  [[1, 5, 7, 3], [1, 0, 0]],
  [[0, 4, 5, 1], [0, -1, 0]],
  [[2, 3, 7, 6], [0, 1, 0]],
  [[0, 1, 3, 2], [0, 0, -1]],
  [[4, 6, 7, 5], [0, 0, 1]],
];
const L: Vec3 = (() => {
  const v: Vec3 = [-0.45, -0.8, -0.55];
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
})();

/** Shaded cubes climb an endless spiral staircase, fading in below and out above. */
export const CubeStaircase = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.36;
      const climb = t * 0.11;
      const view = (p: Vec3) => rotXYZ(p, -0.42, t * 0.25);
      const cubes: { z: number; s: number; i: number; yaw: number; c: Vec3 }[] = [];
      for (let i = 0; i < N; i++) {
        const s = fract(i / N + climb); // 0 bottom → 1 top
        const ang = s * TAU;
        const c: Vec3 = [Math.cos(ang) * 0.68, 1.1 - s * 2.2, Math.sin(ang) * 0.68];
        cubes.push({ z: view(c)[2], s, i, yaw: -ang, c });
      }
      cubes.sort((a, b) => b.z - a.z);
      // central column
      const top = project(view([0, -1.1, 0]), cx, cy, R, FOV), bot = project(view([0, 1.1, 0]), cx, cy, R, FOV);
      const cg = ctx.createLinearGradient(top[0], top[1], bot[0], bot[1]);
      cg.addColorStop(0, alpha(accent, 0));
      cg.addColorStop(0.5, alpha(accent, 0.35));
      cg.addColorStop(1, alpha(accent, 0));
      ctx.strokeStyle = cg;
      ctx.lineWidth = Math.max(0.6, w / 110);
      ctx.beginPath();
      ctx.moveTo(top[0], top[1]);
      ctx.lineTo(bot[0], bot[1]);
      ctx.stroke();
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(0.5, w / 220);
      const H = 0.14;
      for (const cube of cubes) {
        const fade = smoothstep(0, 0.18, cube.s) * (1 - smoothstep(0.8, 1, cube.s));
        if (fade <= 0.001) continue;
        const sz = H * (0.75 + 0.35 * Math.sin(Math.PI * cube.s));
        const world = (lp: Vec3): Vec3 => {
          const r = rotXYZ(lp, 0, cube.yaw);
          return view([cube.c[0] + r[0], cube.c[1] + r[1], cube.c[2] + r[2]]);
        };
        const V: Vec3[] = [];
        for (let k = 0; k < 8; k++) V.push(world([k & 1 ? sz : -sz, k & 2 ? sz : -sz, k & 4 ? sz : -sz]));
        const P = V.map((v) => project(v, cx, cy, R, FOV));
        const centre = world([0, 0, 0]);
        const tint = mix(color, accent, 0.25 + 0.6 * cube.s, 1);
        for (const [idx, n0] of FACES) {
          const n = view(rotXYZ(n0, 0, cube.yaw));
          const fc: Vec3 = [centre[0] + n[0] * sz, centre[1] + n[1] * sz, centre[2] + n[2] * sz];
          // visible if the face points toward the eye at (0,0,-FOV)
          if (n[0] * fc[0] + n[1] * fc[1] + n[2] * (fc[2] + FOV) >= 0) continue;
          const lam = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
          ctx.beginPath();
          idx.forEach((k, j) => (j ? ctx.lineTo(P[k][0], P[k][1]) : ctx.moveTo(P[k][0], P[k][1])));
          ctx.closePath();
          ctx.globalAlpha = fade * (0.2 + 0.75 * lam);
          ctx.fillStyle = tint;
          ctx.fill();
          ctx.globalAlpha = fade * 0.7;
          ctx.strokeStyle = color;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    },
  },
  'CubeStaircase',
);

export const cubeStaircaseMeta: LoaderMeta = {
  id: 'cube-staircase',
  name: 'Cube Staircase',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Shaded cubes climbing an endless spiral staircase around a glowing axis.',
  tags: ['cubes', 'spiral', 'staircase', 'shaded'],
  component: CubeStaircase,
};
