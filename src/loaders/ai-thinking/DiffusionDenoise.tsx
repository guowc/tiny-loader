import { createCanvasLoader, alpha, mix, fract, lerp, smoothstep, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { hash } from './_utils';

interface G { tx: number; ty: number; ang: number }
const N = 240;
const P = 4.2;

/** Diffusion denoising: random grain resolves step by step into a clean ring, then diffuses back to noise. */
export const DiffusionDenoise = createCanvasLoader<G[]>(
  {
    init: ({ rand }) =>
      Array.from({ length: N }, () => {
        const ang = rand() * TAU;
        const r = 0.78 + 0.22 * Math.sqrt(rand());
        return { tx: Math.cos(ang) * r, ty: Math.sin(ang) * r, ang };
      }),
    draw: ({ ctx, t, w, h, color, accent }, gs) => {
      const cx = w / 2, cy = h / 2, R = w * 0.32;
      const p = fract(t / P);
      // denoise 0.02..0.55, hold, re-noise 0.72..0.98
      const s = p < 0.62 ? easeInOutCubic(smoothstep(0.02, 0.55, p)) : 1 - easeInOutCubic(smoothstep(0.72, 0.98, p));
      const step = Math.floor(t * 14);
      const cyc = Math.floor(t / P);
      const q = Math.max(0.9, w / 80);
      const glow = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, R * 1.4);
      glow.addColorStop(0, alpha(accent, 0));
      glow.addColorStop(0.65, alpha(accent, 0.16 * s * s));
      glow.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < N; i++) {
        const g = gs[i];
        const noise = 1 - s;
        const na = hash(i, cyc) * TAU, nr = 1.25 * Math.sqrt(hash(i + 0.5, cyc * 1.7));
        const nx = Math.cos(na) * nr, ny = Math.sin(na) * nr;
        const jx = (hash(i, step) * 2 - 1) * 0.25 * noise, jy = (hash(i * 1.3, step + 0.5) * 2 - 1) * 0.25 * noise;
        const x = cx + (lerp(nx, g.tx, s) + jx) * R;
        const y = cy + (lerp(ny, g.ty, s) + jy) * R;
        const shade = 0.5 + 0.5 * Math.cos(g.ang - t * 1.2);
        const a = 0.25 + 0.55 * hash(i, step + 3) * noise + 0.55 * s;
        ctx.fillStyle = s > 0.02 ? mix(color, accent, shade * s, Math.min(1, a)) : alpha(color, a);
        const sz = q * (1 + 0.6 * s);
        ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
      }
    },
  },
  'DiffusionDenoise',
);

export const diffusionDenoiseMeta: LoaderMeta = {
  id: 'diffusion-denoise',
  name: 'Diffusion Denoise',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Random grain denoises step by step into a clean glowing ring, then diffuses back.',
  tags: ['diffusion', 'noise', 'grain', 'generative'],
  component: DiffusionDenoise,
};
