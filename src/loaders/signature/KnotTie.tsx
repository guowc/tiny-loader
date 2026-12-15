import { createCanvasLoader, alpha, mix, fract, clamp, easeInOutCubic, project, type LoaderMeta, type Vec3 } from '../../lib';
import { win } from './_utils';

const P = 4.4;
const N = 144;
const L = 6; // segments per chunk
const C = N / L;

type Seg = { z: number; s: number; i: number };

/**
 * A single ring (a doubly-wound circle, so it reads as one band) loosens into a shaded trefoil knot,
 * turns, and pulls itself back into the ring.
 */
export const KnotTie = createCanvasLoader<{ pts: Vec3[]; scr: number[][]; segs: Seg[] }>(
  {
    init: () => ({
      pts: Array.from({ length: N }, () => [0, 0, 0] as Vec3),
      scr: Array.from({ length: N }, () => [0, 0, 0, 0]),
      segs: Array.from({ length: C }, () => ({ z: 0, s: 1, i: 0 })),
    }),
    draw: ({ ctx, t, w, color, accent }, st) => {
      const p = fract(t / P);
      const m = easeInOutCubic(win(p, 0.12, 0.3)) * (1 - easeInOutCubic(win(p, 0.66, 0.3)));
      const cx = w / 2, cy = w / 2, R = w * 0.29;
      const spin = t * 0.55;
      const tilt = 0.55 + 0.25 * Math.sin((t / P) * Math.PI * 2);
      const cs = Math.cos(spin), sn = Math.sin(spin), ct = Math.cos(tilt), stt = Math.sin(tilt);
      const ring = 0.78;
      for (let i = 0; i < N; i++) {
        const s = (i / N) * Math.PI * 2;
        // trefoil
        const kx = (Math.sin(s) + 2 * Math.sin(2 * s)) / 3;
        const ky = (Math.cos(s) - 2 * Math.cos(2 * s)) / 3;
        const kz = (-Math.sin(3 * s) * 0.9) / 3 * 1.6;
        // ring wound twice, aligned with the trefoil's dominant 2s term
        const rx = ring * Math.sin(2 * s), ry = -ring * Math.cos(2 * s);
        let x = rx + (kx - rx) * m, y = ry + (ky - ry) * m, z = kz * m;
        // spin in plane, then tilt toward viewer
        [x, y] = [x * cs - y * sn, x * sn + y * cs];
        [y, z] = [y * ct - z * stt, y * stt + z * ct];
        const q = project([x, y, z], cx, cy, R, 4);
        const o = st.scr[i];
        o[0] = q[0]; o[1] = q[1]; o[2] = q[2]; o[3] = q[3];
      }
      // chunks of the tube, each drawn as a short polyline (overlapping its neighbour by one segment), painted back to front
      for (let c = 0; c < C; c++) {
        let z = 0, sc = 0;
        for (let j = 0; j <= L; j++) { const q = st.scr[(c * L + j) % N]; z += q[3]; sc += q[2]; }
        const g = st.segs[c];
        g.z = z / (L + 1); g.s = sc / (L + 1); g.i = c;
      }
      const order = st.segs.slice().sort((u, v) => v.z - u.z);

      // soft glow under
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.48);
      glow.addColorStop(0, alpha(accent, 0.22 + 0.12 * m));
      glow.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, w);

      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';
      const W = w * 0.085;
      // each layer reaches a little further than the one beneath it, so butt-end seams always fall under the next layer
      const path = (c: number, ext: number, off: number) => {
        ctx.beginPath();
        for (let j = -ext; j <= L + ext; j++) {
          const q = st.scr[(c * L + j + N) % N];
          if (j === -ext) ctx.moveTo(q[0] + off, q[1] + off); else ctx.lineTo(q[0] + off, q[1] + off);
        }
        ctx.stroke();
      };
      for (const g of order) {
        const d = clamp((0.9 - g.z) / 1.8); // 1 near, 0 far
        const lw = W * g.s;
        ctx.strokeStyle = mix(accent, '#0b0b10', 0.6 - 0.4 * d);
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        path(g.i, 0, 0);
        ctx.lineCap = 'butt';
        ctx.strokeStyle = mix(accent, color, 0.12 + 0.4 * d);
        ctx.lineWidth = lw * 0.6;
        path(g.i, 3, 0);
        ctx.strokeStyle = mix(mix(accent, color, 0.12 + 0.4 * d), color, 0.35 + 0.6 * d);
        ctx.lineWidth = lw * 0.18;
        path(g.i, 4, -lw * 0.13);
      }
    },
  },
  'KnotTie',
);

export const knotTieMeta: LoaderMeta = {
  id: 'sig-knot-tie',
  name: 'Knot Tie',
  category: 'signature',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A glossy ring loosens into a shaded trefoil knot, turns, and pulls itself back into a ring.',
  tags: ['knot', 'trefoil', 'tube', 'morph', '3d'],
  component: KnotTie,
};
