import { createCanvasLoader, alpha, project, rotX, rotY, rotZ, TAU, type LoaderMeta, type Vec3 } from '../../lib';

const SEG = 56;
type Seg = { x1: number; y1: number; x2: number; y2: number; z: number; s: number; ring: number };

/** Three nested rings tumbling on different axes like a gyroscope, depth-shaded. */
export const GyroRings = createCanvasLoader<{ segs: Seg[] }>(
  {
    init: () => ({
      segs: Array.from({ length: SEG * 3 }, () => ({ x1: 0, y1: 0, x2: 0, y2: 0, z: 0, s: 1, ring: 0 })),
    }),
    draw: ({ ctx, t, w, h, color, accent }, st) => {
      const cx = w / 2, cy = h / 2, R = w * 0.4;
      const xf = [
        (p: Vec3) => rotX(rotY(p, t * 0.9), 1.15 + 0.25 * Math.sin(t * 0.7)),
        (p: Vec3) => rotY(rotX(p, t * 1.25), 0.5),
        (p: Vec3) => rotZ(rotX(rotY(p, -t * 1.6), 0.9), t * 0.6),
      ];
      const radii = [1, 0.76, 0.52];
      let k = 0;
      const beads: [number, number, number, number][] = [];
      for (let r = 0; r < 3; r++) {
        let prev = project(xf[r]([radii[r], 0, 0]), cx, cy, R);
        for (let i = 1; i <= SEG; i++) {
          const u = (i / SEG) * TAU;
          const p = project(xf[r]([Math.cos(u) * radii[r], Math.sin(u) * radii[r], 0]), cx, cy, R);
          const s = st.segs[k++];
          s.x1 = prev[0]; s.y1 = prev[1]; s.x2 = p[0]; s.y2 = p[1];
          s.z = (prev[3] + p[3]) / 2; s.s = (prev[2] + p[2]) / 2; s.ring = r;
          prev = p;
        }
        const bu = t * (2.2 - r * 0.4) + r * 2;
        const bp = project(xf[r]([Math.cos(bu) * radii[r], Math.sin(bu) * radii[r], 0]), cx, cy, R);
        beads.push([bp[0], bp[1], bp[2], bp[3]]);
      }
      st.segs.sort((a, b) => b.z - a.z);
      // core glow
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.32);
      g.addColorStop(0, alpha(accent, 0.55));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.32, 0, TAU);
      ctx.fill();
      ctx.lineCap = 'round';
      const lw = w * 0.028;
      for (const s of st.segs) {
        const near = Math.min(1, Math.max(0, (s.s - 0.72) / 0.6));
        ctx.strokeStyle = alpha(color, 0.18 + 0.82 * near);
        ctx.lineWidth = lw * (0.6 + 0.6 * near);
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }
      for (const [x, y, sc] of beads) {
        const near = Math.min(1, Math.max(0, (sc - 0.72) / 0.6));
        const rr = w * 0.07 * sc;
        const bg = ctx.createRadialGradient(x, y, 0, x, y, rr);
        bg.addColorStop(0, alpha(accent, 0.4 + 0.6 * near));
        bg.addColorStop(1, alpha(accent, 0));
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, TAU);
        ctx.fill();
        ctx.fillStyle = alpha(accent, 0.5 + 0.5 * near);
        ctx.beginPath();
        ctx.arc(x, y, w * 0.018 * sc, 0, TAU);
        ctx.fill();
      }
    },
  },
  'GyroRings',
);

export const gyroRingsMeta: LoaderMeta = {
  id: 'gyro-rings',
  name: 'Gyro Rings',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Three nested rings tumble on separate axes like a gyroscope around a glowing core.',
  tags: ['gyroscope', '3d', 'rings', 'orbit'],
  component: GyroRings,
};
