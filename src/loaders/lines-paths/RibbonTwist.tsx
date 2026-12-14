import { createCanvasLoader, mix, project, rotX, rotY, smoothstep, type LoaderMeta, type Vec3 } from '../../lib';

const N = 64;

type Quad = { z: number; pts: number[]; nz: number; u: number };

/** A satin ribbon twists through 3D space, its two faces catching light in turn. */
export const RibbonTwist = createCanvasLoader<{ quads: Quad[]; P: number[][] }>(
  {
    init: () => ({
      quads: Array.from({ length: N }, () => ({ z: 0, pts: [0, 0, 0, 0, 0, 0, 0, 0], nz: 0, u: 0 })),
      P: Array.from({ length: (N + 1) * 2 }, () => [0, 0, 0, 0]),
    }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2, R = w * 0.42;
      const W = 0.21;
      const nzs: number[] = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const x = u * 2 - 1;
        const y = 0.22 * Math.sin(Math.PI * x * 1.2 + t * 1.6);
        const z = 0.25 * Math.cos(Math.PI * x * 0.9 + t * 1.1);
        const phi = Math.PI * x * 1.25 - t * 2.2;
        const taper = smoothstep(0, 0.18, u) * smoothstep(1, 0.82, u);
        const ww = W * (0.35 + 0.65 * taper);
        const dy = Math.cos(phi) * ww, dz = Math.sin(phi) * ww;
        const tilt = (p: Vec3) => rotX(rotY(p, 0.25 * Math.sin(t * 0.5)), 0.35);
        const a = tilt([x, y + dy, z + dz]);
        const b = tilt([x, y - dy, z - dz]);
        const pa = project(a, cx, cy, R, 3.2), pb = project(b, cx, cy, R, 3.2);
        s.P[i * 2][0] = pa[0]; s.P[i * 2][1] = pa[1]; s.P[i * 2][2] = pa[3];
        s.P[i * 2 + 1][0] = pb[0]; s.P[i * 2 + 1][1] = pb[1]; s.P[i * 2 + 1][2] = pb[3];
        nzs.push(Math.cos(phi));
      }
      for (let i = 0; i < N; i++) {
        const q = s.quads[i];
        const A = s.P[i * 2], B = s.P[i * 2 + 1], C = s.P[i * 2 + 3], D = s.P[i * 2 + 2];
        q.pts[0] = A[0]; q.pts[1] = A[1]; q.pts[2] = B[0]; q.pts[3] = B[1];
        q.pts[4] = C[0]; q.pts[5] = C[1]; q.pts[6] = D[0]; q.pts[7] = D[1];
        q.z = (A[2] + B[2] + C[2] + D[2]) / 4;
        q.nz = (nzs[i] + nzs[i + 1]) / 2;
        q.u = (i + 0.5) / N;
      }
      const order = s.quads.slice().sort((a, b) => b.z - a.z);
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(0.5, w / 300);
      for (const q of order) {
        const front = q.nz >= 0;
        const lit = 0.3 + 0.7 * Math.abs(q.nz);
        const edge = smoothstep(0, 0.12, q.u) * smoothstep(1, 0.88, q.u);
        const depth = 0.75 + 0.25 * (1 - (q.z + 0.5));
        const c = front ? mix(color, accent, 0.15 + 0.3 * (1 - lit), lit * depth * edge) : mix(accent, color, 0.25 * (1 - lit), (0.35 + 0.6 * lit) * depth * edge);
        ctx.fillStyle = c;
        ctx.strokeStyle = c;
        ctx.beginPath();
        ctx.moveTo(q.pts[0], q.pts[1]);
        ctx.lineTo(q.pts[2], q.pts[3]);
        ctx.lineTo(q.pts[4], q.pts[5]);
        ctx.lineTo(q.pts[6], q.pts[7]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    },
  },
  'RibbonTwist',
);

export const ribbonTwistMeta: LoaderMeta = {
  id: 'ribbon-twist',
  name: 'Ribbon Twist',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A satin ribbon twists through 3D space, its two faces catching light in turn.',
  tags: ['ribbon', '3d', 'twist', 'satin', 'bezier'],
  component: RibbonTwist,
};
