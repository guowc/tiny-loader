import { createCanvasLoader, alpha, mix, fract, clamp, lerp, easeInOutCubic, project, type LoaderMeta, type Vec3 } from '../../lib';
import { easeInOutBack, win } from './_utils';

const P = 3.8;
const SEG = 48; // segments per ring
const L = 4; // segments per painted chunk
const RINGS = 3;
const R0 = [1, 0.78, 0.56];
const MERGED = 0.86;
// rotation axis per ring (unit) and number of half turns per cycle (a ring is symmetric under a half turn)
const AXES: Vec3[] = [[1, 0, 0], [0, 1, 0], [Math.SQRT1_2, Math.SQRT1_2, 0]];
const TURNS = [3, 2, 1];

function rotAxis(p: Vec3, k: Vec3, a: number): Vec3 {
  // Rodrigues rotation
  const c = Math.cos(a), s = Math.sin(a);
  const d = k[0] * p[0] + k[1] * p[1] + k[2] * p[2];
  const cx = k[1] * p[2] - k[2] * p[1], cy = k[2] * p[0] - k[0] * p[2], cz = k[0] * p[1] - k[1] * p[0];
  return [p[0] * c + cx * s + k[0] * d * (1 - c), p[1] * c + cy * s + k[1] * d * (1 - c), p[2] * c + cz * s + k[2] * d * (1 - c)];
}

type Chunk = { r: number; c: number; z: number; s: number };

/** Three gimbal rings tumble on their own axes, then click one by one into a single aligned ring. */
export const Gyro = createCanvasLoader<{ scr: Float32Array; chunks: Chunk[] }>(
  {
    init: () => ({
      scr: new Float32Array(RINGS * SEG * 4),
      chunks: Array.from({ length: (RINGS * SEG) / L }, () => ({ r: 0, c: 0, z: 0, s: 1 })),
    }),
    draw: ({ ctx, t, w, color, accent }, st) => {
      const p = fract(t / P);
      const cx = w / 2, cy = w / 2, R = w * 0.36;
      const split = easeInOutCubic(win(p, 0.06, 0.2)) * (1 - easeInOutCubic(win(p, 0.8, 0.1)));
      const snap = Math.exp(-Math.pow((fract(p - 0.86 + 0.5) - 0.5) / 0.06, 2)); // bell around the merge
      const sway = Math.sin((t / P) * Math.PI * 2) * 0.12;
      const tilt = 0.7 * split; // the open gimbal leans back; the locked ring faces you

      for (let r = 0; r < RINGS; r++) {
        const g = easeInOutBack(win(p, 0.08 + r * 0.07, 0.6), 1.2);
        const ang = g * Math.PI * TURNS[r];
        const rad = lerp(MERGED, R0[r], split);
        for (let i = 0; i < SEG; i++) {
          const a = (i / SEG) * Math.PI * 2;
          let v: Vec3 = [Math.cos(a) * rad, Math.sin(a) * rad, 0];
          v = rotAxis(v, AXES[r], ang);
          v = rotAxis(v, [1, 0, 0], tilt);
          v = rotAxis(v, [0, 1, 0], sway);
          const q = project(v, cx, cy, R, 4);
          const o = (r * SEG + i) * 4;
          st.scr[o] = q[0]; st.scr[o + 1] = q[1]; st.scr[o + 2] = q[2]; st.scr[o + 3] = q[3];
        }
      }
      let n = 0;
      for (let r = 0; r < RINGS; r++)
        for (let c = 0; c < SEG / L; c++) {
          let z = 0, s = 0;
          for (let j = 0; j <= L; j++) { const o = (r * SEG + ((c * L + j) % SEG)) * 4; z += st.scr[o + 3]; s += st.scr[o + 2]; }
          const k = st.chunks[n++];
          k.r = r; k.c = c; k.z = z / (L + 1); k.s = s / (L + 1);
        }
      const order = st.chunks.slice().sort((a, b) => b.z - a.z);

      // soft halo, brighter as the rings lock
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.5);
      halo.addColorStop(0, alpha(accent, 0.1 + 0.2 * snap));
      halo.addColorStop(0.7, alpha(accent, 0.06 + 0.22 * snap));
      halo.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, w);

      const path = (k: Chunk) => {
        ctx.beginPath();
        for (let j = 0; j <= L; j++) {
          const o = (k.r * SEG + ((k.c * L + j) % SEG)) * 4;
          if (j) ctx.lineTo(st.scr[o], st.scr[o + 1]); else ctx.moveTo(st.scr[o], st.scr[o + 1]);
        }
        ctx.stroke();
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const W = w * 0.038;
      const tint = [0, 0.5, 1];
      for (const k of order) {
        const d = clamp((1 - k.z) / 2); // 1 near
        const base = mix(color, accent, tint[k.r] * (1 - 0.6 * (1 - split)));
        ctx.lineCap = 'butt';
        ctx.strokeStyle = alpha(accent, (0.12 + 0.18 * d) * (0.6 + 1.4 * snap));
        ctx.lineWidth = W * k.s * (2.6 + 1.2 * snap);
        path(k);
        ctx.lineCap = 'round';
        ctx.strokeStyle = mix(base, '#14141c', 0.5 * (1 - d));
        ctx.lineWidth = W * k.s * (1 + 0.25 * snap);
        path(k);
      }
    },
  },
  'Gyro',
);

export const gyroMeta: LoaderMeta = {
  id: 'sig-gyro',
  name: 'Gyro',
  category: 'signature',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Three gimbal rings tumble on their own axes, then click one by one into a single aligned ring.',
  tags: ['gimbal', 'gyroscope', 'rings', 'align', '3d'],
  component: Gyro,
};
