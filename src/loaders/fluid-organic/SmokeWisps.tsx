import { createCanvasLoader, alpha, mix, noise2, fract, TAU, type LoaderMeta } from '../../lib';

const N = 34;
const LIFE = 3.2;

/** Soft smoke wisps curl upward from an ember, drifting on a noise breeze. */
export const SmokeWisps = createCanvasLoader<{ seeds: number[] }>(
  {
    init: ({ rand }) => ({ seeds: Array.from({ length: N }, () => rand()) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const x0 = w / 2, y0 = h * 0.8;
      // ember glow
      const eg = ctx.createRadialGradient(x0, y0, 0, x0, y0, w * 0.16);
      eg.addColorStop(0, alpha(accent, 0.55 + 0.1 * Math.sin(t * 5)));
      eg.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(x0, y0, w * 0.16, 0, TAU);
      ctx.fill();
      for (let i = 0; i < N; i++) {
        const sd = s.seeds[i];
        const birth = Math.floor(t / LIFE + i / N); // generation index keeps each puff's path unique
        const age = fract(t / LIFE + i / N);
        const id = i * 17.3 + birth * 3.1;
        const rise = age * h * 0.68;
        const drift = noise2(id, age * 1.6 + t * 0.15) * w * 0.24 * age + Math.sin(age * 5 + sd * TAU) * w * 0.03 * age;
        const x = x0 + drift + (sd - 0.5) * w * 0.04;
        const y = y0 - rise;
        const r = w * (0.04 + 0.13 * Math.pow(age, 0.8));
        const a = Math.sin(Math.PI * Math.min(1, age * 1.15)) * (0.34 - 0.14 * age);
        if (a <= 0.004) continue;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const k = Math.min(1, age * 1.4);
        g.addColorStop(0, mix(accent, color, k, a));
        g.addColorStop(1, mix(accent, color, k, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = mix(accent, '#ffffff', 0.4);
      ctx.beginPath();
      ctx.arc(x0, y0, Math.max(0.8, w * 0.022), 0, TAU);
      ctx.fill();
    },
  },
  'SmokeWisps',
);

export const smokeWispsMeta: LoaderMeta = {
  id: 'smoke-wisps',
  name: 'Smoke Wisps',
  category: 'fluid-organic',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Soft smoke wisps curl upward from a glowing ember on a noise breeze.',
  tags: ['smoke', 'particles', 'noise', 'ember', 'subtle'],
  component: SmokeWisps,
};
