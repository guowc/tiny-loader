import { createCanvasLoader, alpha, mix, fract, project, rotX, smoothstep, TAU, type LoaderMeta, type Vec3 } from '../../lib';

const N = 170;
const T = 5;

/** Stars stream outward along two spiral arms of a tilted, slowly turning galaxy. */
export const GalaxyStream = createCanvasLoader<{ arm: number[]; off: number[]; jit: number[]; jy: number[]; sz: number[] }>(
  {
    init: ({ rand }) => ({
      arm: Array.from({ length: N }, (_, i) => i % 2),
      off: Array.from({ length: N }, () => rand()),
      jit: Array.from({ length: N }, () => (rand() - 0.5) * 2),
      jy: Array.from({ length: N }, () => (rand() - 0.5) * 2),
      sz: Array.from({ length: N }, () => 0.5 + rand()),
    }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2, R = w * 0.44;
      const spin = t * 0.35;
      const tilt = 1.05;
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.2);
      core.addColorStop(0, alpha(accent, 0.55));
      core.addColorStop(0.3, alpha(accent, 0.18));
      core.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.2, w * 0.2 * 0.62, 0, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < N; i++) {
        const l = fract(t / T + s.off[i]);
        const r = 0.06 + 0.94 * Math.pow(l, 0.8);
        const spread = 0.12 + 0.35 * r;
        const a = s.arm[i] * Math.PI + 2.4 * Math.log(r / 0.06) * 0.62 + s.jit[i] * spread - spin;
        let p: Vec3 = [r * Math.cos(a), s.jy[i] * 0.05 * (1 - r), r * Math.sin(a)];
        p = rotX(p, tilt);
        const [x, y, sc, z] = project(p, cx, cy, R, 3.4);
        const fade = smoothstep(0, 0.12, l) * (1 - smoothstep(0.7, 1, l));
        const depth = 0.6 + 0.4 * smoothstep(0.5, -0.5, z);
        const rad = Math.max(0.5, w * 0.0115 * s.sz[i] * sc * (1.2 - 0.5 * r));
        ctx.fillStyle = alpha(mix(accent, color, Math.min(1, r * 1.4)), fade * depth * 0.95);
        ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = alpha(color, 0.95);
      ctx.beginPath(); ctx.arc(cx, cy, w * 0.025, 0, TAU); ctx.fill();
    },
  },
  'GalaxyStream',
);

export const galaxyStreamMeta: LoaderMeta = {
  id: 'galaxy-stream',
  name: 'Galaxy Stream',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Stars stream outward along the spiral arms of a tilted, turning galaxy.',
  tags: ['galaxy', 'spiral', 'stars', '3d', 'particles'],
  component: GalaxyStream,
};
