import { createCanvasLoader, alpha, mix, fract, smoothstep, easeInOutCubic, easeInOutSine, noise2, TAU, type LoaderMeta } from '../../lib';
import { glow } from './_utils';
import { ringGroove, sphere } from './_material';

const N = 10;
const P = 3.4;

/** Diffusion denoising: drifting noisy dots settle into a perfect ring, glow, and dissolve back into noise. */
export const DenoiseRing = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2;
      const p = fract(t / P);
      let A: number;
      if (p < 0.06) A = 1;
      else if (p < 0.5) A = 1 - easeInOutCubic((p - 0.06) / 0.44);
      else if (p < 0.72) A = 0;
      else A = easeInOutSine((p - 0.72) / 0.28);
      const clean = 1 - smoothstep(0, 0.12, A);
      const pulse = Math.sin(Math.PI * smoothstep(0.48, 0.78, p));
      const R = w * 0.29 * (1 + 0.05 * pulse);
      const rot = t * 0.7;
      glow(ctx, cx, cy, w * 0.48, accent, 0.25 * pulse);
      // a solid groove settles in when the ring is clean; the beads sit in it
      const settle = smoothstep(0.35, 0.6, p) * (1 - smoothstep(0.72, 0.9, p));
      if (settle > 0.01) {
        ctx.globalAlpha = settle;
        ringGroove(ctx, cx, cy, R, w * 0.1, color, 0.11);
        ctx.strokeStyle = alpha(accent, 0.22 * clean);
        ctx.lineWidth = w * 0.05;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      for (let i = 0; i < N; i++) {
        const a = rot + (i / N) * TAU;
        const nx = noise2(i * 1.73, t * 0.9) + 0.6 * noise2(i * 3.1 + 9, t * 1.7);
        const ny = noise2(i * 2.31 + 5, t * 0.9) + 0.6 * noise2(i * 2.7 + 3, t * 1.7);
        const x = cx + Math.cos(a) * R + nx * w * 0.13 * A;
        const y = cy + Math.sin(a) * R + ny * w * 0.13 * A;
        const sz = 1 + 0.35 * A * noise2(i * 4.1, t * 0.6);
        const tint = clean * (0.5 + 0.5 * Math.cos(a - rot * 2));
        sphere(ctx, x, y, w * 0.047 * sz, mix(color, accent, 0.25 + 0.75 * tint), { a: 0.6 + 0.4 * (1 - A * 0.6), spec: 0.6 });
      }
    },
  },
  'DenoiseRing',
);

export const denoiseRingMeta: LoaderMeta = {
  id: 'denoise-ring',
  name: 'Denoise Ring',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Noisy dots denoise into a perfect glowing ring, then dissolve back into noise.',
  tags: ['diffusion', 'denoise', 'generate', 'ring'],
  component: DenoiseRing,
};
