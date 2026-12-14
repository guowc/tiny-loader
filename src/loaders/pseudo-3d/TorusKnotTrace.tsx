import { fract, createCanvasLoader, alpha, mix, project, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { near01, rotXYZ } from './_utils';

const N = 300;
const knot = (u: number): Vec3 => {
  // (2,5) torus knot: winds twice around the axis, five times through the hole
  const r = 0.68 + 0.27 * Math.cos(5 * u);
  return [r * Math.cos(2 * u), r * Math.sin(2 * u), 0.27 * Math.sin(5 * u)];
};

/** A (2,5) torus knot traced by a glowing comet whose tail fades along the curve. */
export const TorusKnotTrace = createCanvasLoader<{ base: Vec3[] }>(
  {
    init: () => ({ base: Array.from({ length: N }, (_, i) => knot((i / N) * TAU)) }),
    draw: ({ ctx, t, w, color, accent }, s) => {
      const cx = w / 2, cy = w / 2, R = w * 0.4;
      const P = s.base.map((p) => project(rotXYZ(rotXYZ(p, 0, 0, t * 0.35), 0.42 + 0.14 * Math.sin(t * 0.5), 0.2 * Math.sin(t * 0.37)), cx, cy, R, 3.2));
      const lw = Math.max(0.7, w / 70);
      ctx.lineCap = 'round';
      // faint knot body, bucketed by depth (back to front)
      const B = 4;
      for (let b = 0; b < B; b++) {
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          const p = P[i], q = P[(i + 1) % N];
          const d = near01((p[3] + q[3]) / 2, 0.9);
          if (Math.min(B - 1, Math.floor(d * B)) !== b) continue;
          ctx.moveTo(p[0], p[1]);
          ctx.lineTo(q[0], q[1]);
        }
        ctx.strokeStyle = alpha(color, 0.16 + 0.34 * (b / (B - 1)));
        ctx.lineWidth = lw * (0.7 + 0.4 * (b / (B - 1)));
        ctx.stroke();
      }
      // comet tail
      const head = fract(t / 3.6) * N;
      const H = Math.floor(head);
      const TAIL = 80;
      for (let k = TAIL; k >= 0; k--) {
        const i = (H - k + N) % N;
        const p = P[i], q = P[(i + 1) % N];
        const f = 1 - k / TAIL;
        const d = near01((p[3] + q[3]) / 2, 0.9);
        ctx.strokeStyle = mix(accent, color, f * f, f * f * (0.35 + 0.65 * d));
        ctx.lineWidth = lw * (0.5 + 1.4 * f) * p[2];
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(q[0], q[1]);
        ctx.stroke();
      }
      // glowing head (interpolated)
      const fr = head - H;
      const a = P[H], b = P[(H + 1) % N];
      const x = a[0] + (b[0] - a[0]) * fr, y = a[1] + (b[1] - a[1]) * fr;
      const d = near01(a[3], 0.9);
      const gr = w * (0.07 + 0.04 * d);
      const g = ctx.createRadialGradient(x, y, 0, x, y, gr);
      g.addColorStop(0, alpha(color, 0.95));
      g.addColorStop(0.25, alpha(accent, 0.55));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, gr, 0, TAU);
      ctx.fill();
    },
  },
  'TorusKnotTrace',
);

export const torusKnotTraceMeta: LoaderMeta = {
  id: 'torus-knot-trace',
  name: 'Torus Knot',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A slowly tilting torus knot traced by a glowing comet.',
  tags: ['knot', 'torus', 'comet', 'trace'],
  component: TorusKnotTrace,
};
