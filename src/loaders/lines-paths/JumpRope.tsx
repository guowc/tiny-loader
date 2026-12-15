import { createCanvasLoader, alpha, mix, project, rotX, rotY, TAU, type LoaderMeta, type Vec3 } from '../../lib';

const N = 48;

/** A rope held at both ends swings round through 3D, thickening as it sweeps toward you. */
export const JumpRope = createCanvasLoader<{ P: Float32Array }>(
  {
    init: () => ({ P: new Float32Array((N + 1) * 4) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h * 0.46, R = w * 0.42;
      // gravity: rope speeds through the bottom, eases over the top
      const base = t * 3.4;
      const th = base + 0.45 * Math.sin(base);
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const x = u * 2 - 1;
        const arch = Math.sin(Math.PI * u);
        const a = th - 0.35 * arch; // middle trails the hands slightly
        let p: Vec3 = [x * 0.95, Math.cos(a) * 0.62 * arch, Math.sin(a) * 0.62 * arch];
        p = rotX(rotY(p, 0.22), -0.28);
        const q = project(p, cx, cy, R, 3);
        s.P[i * 4] = q[0];
        s.P[i * 4 + 1] = q[1];
        s.P[i * 4 + 2] = q[2];
        s.P[i * 4 + 3] = q[3];
      }
      // ground shadow follows the rope's lowest sweep
      const low = Math.max(0, Math.cos(th - 0.35));
      ctx.fillStyle = alpha(color, 0.06 + 0.1 * low);
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.86, w * (0.22 + 0.12 * low), w * 0.03, 0, 0, TAU);
      ctx.fill();

      ctx.lineCap = 'round';
      for (let i = 0; i < N; i++) {
        const z = (s.P[i * 4 + 3] + s.P[i * 4 + 7]) / 2; // -0.6 near .. 0.6 far
        const near = Math.min(1, Math.max(0, 0.5 - z * 0.85));
        const sc = (s.P[i * 4 + 2] + s.P[i * 4 + 6]) / 2;
        ctx.strokeStyle = mix(color, accent, near, 0.35 + 0.65 * near);
        ctx.lineWidth = Math.max(1, w * 0.03 * sc * (0.75 + 0.5 * near));
        ctx.beginPath();
        ctx.moveTo(s.P[i * 4], s.P[i * 4 + 1]);
        ctx.lineTo(s.P[i * 4 + 4], s.P[i * 4 + 5]);
        ctx.stroke();
      }
      // handles
      for (const i of [0, N]) {
        const x = s.P[i * 4], y = s.P[i * 4 + 1];
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.5, w * 0.04), 0, TAU);
        ctx.fill();
      }
      // glow at the near-most point of the sweep
      let bi = 0, bz = 9;
      for (let i = 0; i <= N; i++) if (s.P[i * 4 + 3] < bz) { bz = s.P[i * 4 + 3]; bi = i; }
      const gx = s.P[bi * 4], gy = s.P[bi * 4 + 1];
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, w * 0.14);
      g.addColorStop(0, alpha(accent, 0.45 * Math.min(1, -bz * 2)));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, w * 0.14, 0, TAU);
      ctx.fill();
    },
  },
  'JumpRope',
);

export const jumpRopeMeta: LoaderMeta = {
  id: 'jump-rope',
  name: 'Jump Rope',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A rope held at both ends swings round in 3D, thickening as it sweeps toward you.',
  tags: ['rope', '3d', 'swing', 'arc', 'physics'],
  component: JumpRope,
};
