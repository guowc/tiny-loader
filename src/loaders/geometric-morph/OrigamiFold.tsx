import { createCanvasLoader, alpha, mix, clamp, easeInOutCubic, smoothstep, fract, project, rotX, rotZ, rotY, TAU, type LoaderMeta, type Vec3 } from '../../lib';

const SIGNS: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; // TL, TR, BR, BL (clockwise)
const PERIOD = 2.8;
const G = 0.05, L = 0.95;

/** Rotate point p (z=0 plane) about an axis through the origin lying along x (horizontal) or y (vertical). */
function hinge(p: Vec3, horizontal: boolean, a: number, sgn: number): Vec3 {
  const c = Math.cos(a), s = Math.sin(a) * sgn;
  return horizontal ? [p[0], p[1] * c, p[1] * s] : [p[0] * c, p[1], p[0] * s];
}

/** Four origami panels fold in one after another in 3D, hold as a diamond, then fold away. */
export const OrigamiFold = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.27;
      const p = fract(t / PERIOD);
      const sway = Math.sin((t / PERIOD) * TAU);
      const cam = (v: Vec3) => rotX(rotY(rotZ(v, Math.PI / 4), sway * 0.18), 0.42 + Math.cos((t / PERIOD) * TAU) * 0.08);

      // faint footprint so the frame is never empty
      ctx.lineWidth = Math.max(0.6, w / 140);
      ctx.lineJoin = 'round';
      for (const [sx, sy] of SIGNS) {
        const q = [[G, G], [G + L, G], [G + L, G + L], [G, G + L]].map(([x, y]) => project(cam([sx * x, sy * y, 0]), cx, cy, R));
        ctx.strokeStyle = alpha(color, 0.1);
        ctx.beginPath();
        q.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        ctx.stroke();
      }

      const tiles: { pts: [number, number, number, number][]; z: number; o: number; lit: number; i: number }[] = [];
      for (let i = 0; i < 4; i++) {
        const [sx, sy] = SIGNS[i];
        const inT = clamp((p - i * 0.09) / 0.2);
        const outT = clamp((p - 0.52 - i * 0.09) / 0.2);
        // fold in around the edge shared with the previous panel, fold out around the edge shared with the next
        const prevHorizontal = i % 2 === 0;
        let horizontal: boolean, a: number;
        if (outT > 0) {
          horizontal = !prevHorizontal;
          a = easeInOutCubic(outT) * Math.PI;
        } else {
          horizontal = prevHorizontal;
          a = (1 - easeInOutCubic(inT)) * Math.PI;
        }
        // fold toward the viewer: sign chosen so the panel lifts (negative z)
        const sgn = horizontal ? -sy : -sx;
        const corners: Vec3[] = [[G, G, 0], [G + L, G, 0], [G + L, G + L, 0], [G, G + L, 0]].map(([x, y]) => [sx * x, sy * y, 0] as Vec3);
        const pts = corners.map((c) => project(cam(hinge(c, horizontal, a, sgn)), cx, cy, R));
        const z = pts.reduce((s, q) => s + q[3], 0) / 4;
        const ca = Math.cos(a);
        const o = smoothstep(-0.25, 0.55, ca);
        if (o <= 0.003) continue;
        tiles.push({ pts, z, o, lit: 0.5 + 0.5 * ca, i });
      }
      tiles.sort((a, b) => b.z - a.z);
      for (const { pts, o, lit, i } of tiles) {
        const base = mix(color, accent, 0.15 + i * 0.22);
        const [x0, y0] = pts[0], [x2, y2] = pts[2];
        const g = ctx.createLinearGradient(x0, y0, x2, y2);
        g.addColorStop(0, mix(base, '#ffffff', 0.25 * lit, o * (0.55 + 0.45 * lit)));
        g.addColorStop(1, alpha(base, o * (0.35 + 0.45 * lit)));
        ctx.fillStyle = g;
        ctx.beginPath();
        pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = alpha(color, o * 0.35 * lit);
        ctx.stroke();
      }
    },
  },
  'OrigamiFold',
);

export const origamiFoldMeta: LoaderMeta = {
  id: 'geo-origami-fold',
  name: 'Origami Fold',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Four panels fold into a diamond one after another in perspective, then fold away.',
  tags: ['fold', 'origami', 'flip', '3d', 'squares'],
  component: OrigamiFold,
};
