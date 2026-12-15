import { fract, createCanvasLoader, mix, project, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { near01, rotXYZ } from './_utils';
import { glow, LIGHT } from './_solid';

const U = 72;
const WIDTH = 0.56;
const SHADOW = '#101016';

const surf = (u: number, v: number): Vec3 => {
  const r = 1 + WIDTH * v * Math.cos(u / 2);
  return [r * Math.cos(u) * 0.8, r * Math.sin(u) * 0.8, WIDTH * v * Math.sin(u / 2) * 0.8];
};

type Quad = { z: number; pts: number[]; shade: number; glow: number };

/** A shaded Möbius ribbon turning in space while a light pulse glides along its single side. */
export const MobiusLoop = createCanvasLoader<{ edges: [Vec3, Vec3][]; quads: Quad[] }>(
  {
    init: () => ({
      edges: Array.from({ length: U }, (_, i) => {
        const u = (i / U) * TAU;
        return [surf(u, -1), surf(u, 1)] as [Vec3, Vec3];
      }),
      quads: Array.from({ length: U }, () => ({ z: 0, pts: [0, 0, 0, 0, 0, 0, 0, 0], shade: 0, glow: 0 })),
    }),
    draw: ({ ctx, t, w, color, accent }, s) => {
      const cx = w / 2, cy = w / 2, R = w * 0.37;
      const ax = 0.62 + 0.18 * Math.sin(t * 0.45), ay = t * 0.4;
      const T = s.edges.map(([a, b]) => [rotXYZ(a, ax, ay, 0.3), rotXYZ(b, ax, ay, 0.3)] as const);
      const S = T.map(([a, b]) => [project(a, cx, cy, R, 3.6), project(b, cx, cy, R, 3.6)] as const);
      const head = fract(t / 3) * U * 2; // two laps cover the whole single surface
      for (let i = 0; i < U; i++) {
        const j = (i + 1) % U;
        const flip = j === 0; // crossing the seam swaps the edges (non-orientable)
        const [a0, a1] = T[i];
        const [b0, b1] = flip ? [T[j][1], T[j][0]] : T[j];
        const [p0, p1] = S[i];
        const [q0, q1] = flip ? [S[j][1], S[j][0]] : S[j];
        // normal from the quad's diagonals
        const d1: Vec3 = [b1[0] - a0[0], b1[1] - a0[1], b1[2] - a0[2]];
        const d2: Vec3 = [a1[0] - b0[0], a1[1] - b0[1], a1[2] - b0[2]];
        const n: Vec3 = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]];
        const nl = Math.hypot(n[0], n[1], n[2]) || 1;
        const q = s.quads[i];
        q.z = (a0[2] + a1[2] + b0[2] + b1[2]) / 4;
        q.shade = 0.35 * Math.abs(n[2] / nl) + 0.65 * Math.abs((n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / nl);
        // the pulse position along the doubled loop; distance measured behind the head
        let du = head - i;
        du = ((du % U) + U) % U;
        q.glow = du < 1 ? 1 : Math.exp(-(du - 1) / 6);
        q.pts[0] = p0[0]; q.pts[1] = p0[1]; q.pts[2] = q0[0]; q.pts[3] = q0[1];
        q.pts[4] = q1[0]; q.pts[5] = q1[1]; q.pts[6] = p1[0]; q.pts[7] = p1[1];
      }
      const order = s.quads.slice().sort((a, b) => b.z - a.z);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      const seal = Math.max(0.6, w / 160);
      const edgeW = Math.max(1, w * 0.016);
      for (const q of order) {
        const d = near01(q.z, 1.2);
        // opaque shading: the ribbon occludes itself like a real surface
        const lum = 0.12 + 0.82 * q.shade * (0.55 + 0.45 * d);
        const base = q.glow > 0.02 ? mix(color, accent, Math.min(1, q.glow * 1.2)) : color;
        ctx.fillStyle = mix(SHADOW, base, Math.min(1, lum + q.glow * 0.5));
        ctx.strokeStyle = ctx.fillStyle;
        const p = q.pts;
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(p[2], p[3]);
        ctx.lineTo(p[4], p[5]);
        ctx.lineTo(p[6], p[7]);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = seal;
        ctx.stroke(); // seal hairline seams between quads
        // crisp rim along both ribbon edges
        ctx.strokeStyle = mix(SHADOW, q.glow > 0.05 ? accent : color, Math.min(1, 0.35 + 0.65 * d + q.glow));
        ctx.lineWidth = edgeW;
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(p[2], p[3]);
        ctx.moveTo(p[6], p[7]);
        ctx.lineTo(p[4], p[5]);
        ctx.stroke();
      }
      // travelling accent pulse: an additive glow riding the head of the light
      const hq = s.quads[Math.floor(head) % U].pts;
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, (hq[0] + hq[4]) / 2, (hq[1] + hq[5]) / 2, w * 0.2, accent, 0.55);
      ctx.globalCompositeOperation = 'source-over';
    },
  },
  'MobiusLoop',
);

export const mobiusLoopMeta: LoaderMeta = {
  id: 'mobius-loop',
  name: 'Möbius Loop',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A shaded Möbius ribbon turns in space as a light pulse glides along its single side.',
  tags: ['mobius', 'ribbon', 'infinite', 'surface'],
  component: MobiusLoop,
};
