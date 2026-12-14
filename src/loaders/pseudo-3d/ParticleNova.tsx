import { fract, createCanvasLoader, alpha, mix, fibonacciSphere, project, easeOutExpo, easeInOutCubic, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { near01, rotXYZ } from './_utils';

const N = 180;
const PERIOD = 3.4;

/** A particle sphere that bursts outward and gracefully re-assembles, over and over. */
export const ParticleNova = createCanvasLoader<{ home: Vec3[]; k: number[]; tw: Vec3[]; buf: number[][] }>(
  {
    init: ({ rand }) => {
      const home = fibonacciSphere(N);
      return {
        home,
        k: home.map(() => 0.55 + rand() * 0.6),
        tw: home.map(() => [rand() - 0.5, rand() - 0.5, rand() - 0.5] as Vec3),
        buf: home.map(() => [0, 0, 0, 0]),
      };
    },
    draw: ({ ctx, t, w, color, accent }, s) => {
      const cx = w / 2, cy = w / 2, R = w * 0.24;
      const f = fract(t / PERIOD);
      // 0 → rest, burst fast, drift, then ease back home
      let E = 0;
      if (f > 0.42 && f < 0.6) E = easeOutExpo((f - 0.42) / 0.18);
      else if (f >= 0.6 && f < 0.95) E = 1 - easeInOutCubic((f - 0.6) / 0.35);
      const breathe = f <= 0.42 ? Math.sin((f / 0.42) * Math.PI) * 0.06 : 0; // gather energy before burst
      const ax = 0.35, ay = t * 0.45;
      for (let i = 0; i < N; i++) {
        const h = s.home[i], k = s.k[i], tw = s.tw[i];
        const ex = 1 - breathe + E * k * 0.45;
        const p: Vec3 = [h[0] * ex + tw[0] * E * 0.25, h[1] * ex + tw[1] * E * 0.25, h[2] * ex + tw[2] * E * 0.25];
        const [x, y, sc, z] = project(rotXYZ(p, ax, ay + E * 0.6 * (k - 1)), cx, cy, R, 7);
        const b = s.buf[i];
        b[0] = x; b[1] = y; b[2] = sc; b[3] = z;
      }
      // core flash at the burst
      const flash = Math.exp(-Math.pow((f - 0.45) / 0.07, 2));
      const coreR = w * (0.14 + 0.12 * flash + breathe);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
      g.addColorStop(0, alpha(accent, 0.2 + 0.6 * flash + breathe * 2));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, w);
      const order = s.buf.slice().sort((a, b) => b[3] - a[3]);
      const dot = Math.max(0.55, w / 95);
      for (const [x, y, sc, z] of order) {
        const d = near01(z, 1.5);
        ctx.fillStyle = mix(color, accent, Math.min(1, E * 0.8 + flash * 0.4), Math.min(1, (0.18 + 0.82 * d * d) * (1 - E * 0.35)));
        ctx.beginPath();
        ctx.arc(x, y, dot * Math.min(sc, 1.15) * (0.6 + 0.5 * d), 0, TAU);
        ctx.fill();
      }
    },
  },
  'ParticleNova',
);

export const particleNovaMeta: LoaderMeta = {
  id: 'particle-nova',
  name: 'Particle Nova',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A rotating particle sphere gathers, bursts outward and re-assembles.',
  tags: ['particles', 'sphere', 'explode', 'burst'],
  component: ParticleNova,
};
