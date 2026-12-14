import { createCanvasLoader, alpha, project, rotX, rotY, smoothstep, TAU, type LoaderMeta, type Vec3 } from '../../lib';

const STEPS = 2600;
const CHUNK = 26;
const COMET = 180;

/** The Lorenz strange attractor slowly rotating in 3D, with comets racing along its wings. */
export const LorenzAttractor = createCanvasLoader<{ pts: Vec3[]; scr: Float32Array }>(
  {
    init: () => {
      let x = 0.1, y = 0, z = 0;
      const dt = 0.0065, s = 10, r = 28, b = 8 / 3;
      const raw: Vec3[] = [];
      for (let i = 0; i < STEPS + 600; i++) {
        const dx = s * (y - x), dy = x * (r - z) - y, dz = x * y - b * z;
        x += dx * dt; y += dy * dt; z += dz * dt;
        if (i >= 600) raw.push([x, y, z]);
      }
      const pts = raw.map(([px, py, pz]) => [px / 27, -(pz - 24) / 27, py / 27] as Vec3);
      return { pts, scr: new Float32Array(STEPS * 3) };
    },
    draw: ({ ctx, t, w, h, color, accent }, st) => {
      const cx = w / 2, cy = h / 2, R = w * 0.42;
      const ry = t * 0.45, rx = 0.25 + 0.1 * Math.sin(t * 0.3);
      const S = st.scr;
      for (let i = 0; i < STEPS; i++) {
        const p = project(rotX(rotY(st.pts[i], ry), rx), cx, cy, R, 5);
        S[i * 3] = p[0]; S[i * 3 + 1] = p[1]; S[i * 3 + 2] = p[2];
      }
      ctx.lineWidth = Math.max(0.6, w * 0.008);
      ctx.lineJoin = 'round';
      for (let c = 0; c < STEPS - 1; c += CHUNK) {
        const end = Math.min(STEPS - 1, c + CHUNK);
        const depth = S[((c + end) >> 1) * 3 + 2];
        ctx.strokeStyle = alpha(color, 0.12 + 0.3 * (depth - 0.8) * 3);
        ctx.beginPath();
        ctx.moveTo(S[c * 3], S[c * 3 + 1]);
        for (let i = c + 1; i <= end; i++) ctx.lineTo(S[i * 3], S[i * 3 + 1]);
        ctx.stroke();
      }
      ctx.lineCap = 'round';
      for (let k = 0; k < 2; k++) {
        const head = Math.floor((t * 260 + k * STEPS * 0.5) % STEPS);
        const env = smoothstep(COMET, COMET + 160, head) * (1 - smoothstep(STEPS - 160, STEPS - 1, head));
        if (env <= 0) continue;
        for (let j = 0; j < COMET; j += 10) {
          const a = head - COMET + j, e = Math.min(head, a + 11);
          const f = j / COMET;
          ctx.strokeStyle = alpha(accent, env * f * f);
          ctx.lineWidth = w * (0.006 + 0.022 * f);
          ctx.beginPath();
          ctx.moveTo(S[a * 3], S[a * 3 + 1]);
          for (let i = a + 1; i <= e; i++) ctx.lineTo(S[i * 3], S[i * 3 + 1]);
          ctx.stroke();
        }
        const hx = S[head * 3], hy = S[head * 3 + 1];
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, w * 0.07);
        g.addColorStop(0, alpha(accent, 0.7 * env));
        g.addColorStop(1, alpha(accent, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(hx, hy, w * 0.07, 0, TAU);
        ctx.fill();
        ctx.fillStyle = alpha(color, env);
        ctx.beginPath();
        ctx.arc(hx, hy, w * 0.014, 0, TAU);
        ctx.fill();
      }
    },
  },
  'LorenzAttractor',
);

export const lorenzAttractorMeta: LoaderMeta = {
  id: 'lorenz-attractor',
  name: 'Lorenz Attractor',
  category: 'generative',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'The Lorenz strange attractor rotating in 3D as comets race along its wings.',
  tags: ['attractor', 'chaos', 'lorenz', '3d'],
  component: LorenzAttractor,
};
