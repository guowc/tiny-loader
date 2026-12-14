import { createCanvasLoader, alpha, mix, fract, project, rotX, smoothstep, TAU, type LoaderMeta, type Vec3 } from '../../lib';

const N = 90;
const T = 3.2;

/** Particles spiral down a tilted whirlpool and vanish into a glowing core. */
export const VortexFunnel = createCanvasLoader<{ ph: number[]; off: number[]; col: number[] }>(
  {
    init: ({ rand }) => ({
      ph: Array.from({ length: N }, () => rand() * TAU),
      off: Array.from({ length: N }, (_, i) => (i / N + rand() * 0.02) % 1),
      col: Array.from({ length: N }, () => rand()),
    }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const R = w * 0.37;
      const tilt = 1.0;
      const depthY = (r: number) => 0.7 * Math.pow(1 - r, 3);
      // vertical centre between the rim's centre and the core
      const yc = (rotX([0, depthY(0), 0], tilt)[1] + rotX([0, depthY(1), 0], tilt)[1]) / 2;
      const cx = w / 2, cy = h / 2 - yc * R;
      const P = (r: number, a: number) => {
        const p: Vec3 = rotX([r * Math.cos(a), depthY(r), r * Math.sin(a)], tilt);
        return project(p, cx, cy, R, 3);
      };
      const ang = (r: number, ph: number) => ph + 1.1 / (r + 0.12) + t * 0.6;
      // faint funnel contours
      ctx.lineWidth = Math.max(0.5, w / 180);
      for (const r of [0.95, 0.66, 0.4, 0.2]) {
        ctx.strokeStyle = alpha(color, 0.05 + (1 - r) * 0.05);
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const p = P(r, (i / 40) * TAU);
          if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
        }
        ctx.stroke();
      }
      const core = P(0, 0);
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(core[0], core[1], 0, core[0], core[1], w * 0.14);
      g.addColorStop(0, alpha(accent, 0.6 + 0.15 * Math.sin(t * 4)));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(core[0], core[1], w * 0.14, 0, TAU); ctx.fill();
      ctx.lineCap = 'round';
      for (let i = 0; i < N; i++) {
        const l = fract(t / T + s.off[i]);
        const rr = (q: number) => Math.pow(1 - Math.max(0, q), 1.6) * 0.98 + 0.02;
        const fade = smoothstep(0, 0.15, l) * (1 - smoothstep(0.8, 1, l));
        if (fade <= 0.01) continue;
        const head = P(rr(l), ang(rr(l), s.ph[i]));
        const front = 0.5 + 0.5 * smoothstep(0.3, -0.3, head[3]);
        ctx.strokeStyle = alpha(mix(color, accent, Math.min(1, l * (0.4 + 0.8 * s.col[i]))), fade * front);
        ctx.lineWidth = Math.max(0.6, w * 0.013 * head[2] * (0.45 + 0.55 * (1 - l)));
        ctx.beginPath();
        for (let k = 4; k >= 0; k--) {
          const q = l - k * 0.012;
          const p = k ? P(rr(q), ang(rr(q), s.ph[i])) : head;
          if (k === 4) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
        }
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = alpha(color, 0.95);
      ctx.beginPath(); ctx.arc(core[0], core[1], w * 0.022, 0, TAU); ctx.fill();
    },
  },
  'VortexFunnel',
);

export const vortexFunnelMeta: LoaderMeta = {
  id: 'vortex-funnel',
  name: 'Vortex Funnel',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Particles spiral down a tilted whirlpool into a glowing core.',
  tags: ['vortex', 'whirlpool', 'particles', '3d', 'spiral'],
  component: VortexFunnel,
};
