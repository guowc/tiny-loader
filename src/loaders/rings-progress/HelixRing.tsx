import { createCanvasLoader, alpha, project, rotX, TAU, type LoaderMeta, type Vec3 } from '../../lib';

const TRAIL = 56;
const STEP = 0.075;
const TWIST = 3;
type Seg = { x1: number; y1: number; x2: number; y2: number; z: number; f: number; s: number };

/** Two strands braid around a tilted ring like a double helix bent into a circle, heads glowing. */
export const HelixRing = createCanvasLoader<{ segs: Seg[] }>(
  {
    init: () => ({ segs: Array.from({ length: TRAIL * 2 + Math.ceil(TRAIL / 4) }, () => ({ x1: 0, y1: 0, x2: 0, y2: 0, z: 0, f: 0, s: 0 })) }),
    draw: ({ ctx, t, w, h, color, accent }, st) => {
      const cx = w / 2, cy = h / 2, R = w * 0.33, r = 0.22;
      const tilt = 0.62 + 0.1 * Math.sin(t * 0.5);
      const head = t * 1.8;
      const pos = (u: number, strand: number): Vec3 => {
        const phi = TWIST * u + strand * Math.PI + t * 1.2;
        const rr = 1 + r * Math.cos(phi);
        return rotX([rr * Math.cos(u), rr * Math.sin(u), r * Math.sin(phi)], tilt);
      };
      ctx.strokeStyle = alpha(color, 0.08);
      ctx.lineWidth = Math.max(1, w * 0.012);
      ctx.beginPath();
      ctx.ellipse(cx, cy, R, R * Math.cos(tilt), 0, 0, TAU);
      ctx.stroke();
      let k = 0;
      const P: [number, number, number][][] = [[], []];
      for (let s = 0; s < 2; s++) {
        for (let i = 0; i <= TRAIL; i++) {
          const p = project(pos(head - i * STEP, s), cx, cy, R, 3.2);
          P[s].push([p[0], p[1], p[3]]);
        }
        for (let i = 0; i < TRAIL; i++) {
          const a = P[s][i], b = P[s][i + 1], e = st.segs[k++];
          e.x1 = a[0]; e.y1 = a[1]; e.x2 = b[0]; e.y2 = b[1]; e.z = (a[2] + b[2]) / 2; e.f = 1 - i / TRAIL; e.s = s;
        }
      }
      // rungs between strands
      for (let i = 2; i < TRAIL; i += 4) {
        const a = P[0][i], b = P[1][i], e = st.segs[k++];
        e.x1 = a[0]; e.y1 = a[1]; e.x2 = b[0]; e.y2 = b[1]; e.z = (a[2] + b[2]) / 2; e.f = 1 - i / TRAIL; e.s = 2;
      }
      const segs = st.segs.slice(0, k).sort((a, b) => b.z - a.z);
      ctx.lineCap = 'round';
      for (const e of segs) {
        const near = Math.min(1, Math.max(0, 0.5 - e.z * 2.2));
        const c = e.s === 1 ? accent : color;
        if (e.s === 2) {
          ctx.strokeStyle = alpha(color, 0.22 * e.f * (0.4 + 0.6 * near));
          ctx.lineWidth = w * 0.01;
        } else {
          ctx.strokeStyle = alpha(c, e.f * (0.3 + 0.7 * near));
          ctx.lineWidth = w * (0.008 + 0.04 * e.f) * (0.75 + 0.5 * near);
        }
        ctx.beginPath();
        ctx.moveTo(e.x1, e.y1);
        ctx.lineTo(e.x2, e.y2);
        ctx.stroke();
      }
      for (let s = 0; s < 2; s++) {
        const [x, y] = P[s][0];
        const c = s ? accent : color;
        const g = ctx.createRadialGradient(x, y, 0, x, y, w * 0.1);
        g.addColorStop(0, alpha(c, 0.45));
        g.addColorStop(1, alpha(c, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, w * 0.1, 0, TAU);
        ctx.fill();
      }
    },
  },
  'HelixRing',
);

export const helixRingMeta: LoaderMeta = {
  id: 'helix-ring',
  name: 'Helix Ring',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Two strands braid around a tilted ring like a double helix, heads glowing.',
  tags: ['helix', 'braid', '3d', 'orbit'],
  component: HelixRing,
};
