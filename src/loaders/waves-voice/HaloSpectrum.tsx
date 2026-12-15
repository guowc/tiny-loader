import { createCanvasLoader, alpha, mix, clamp, noise2, TAU, type LoaderMeta } from '../../lib';

const N = 24;

/** A ring of rounded spectrum bars swells in two turning lobes around a glowing core. */
export const HaloSpectrum = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2;
      const r0 = w * 0.19, Lmax = w * 0.2;
      const rot = t * 0.9 + 0.4 * Math.sin(t * 0.7);
      const env = 0.55 + 0.45 * clamp(0.5 + 0.9 * noise2(t * 1.3, 8.2));

      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, r0 * 1.6);
      core.addColorStop(0, alpha(accent, 0.35 + 0.25 * env));
      core.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, r0 * 1.6, 0, TAU);
      ctx.fill();

      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1.4, w * 0.032);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU - Math.PI / 2;
        const lobe = Math.pow(0.5 + 0.5 * Math.cos(2 * (a - rot)), 2.2);
        const life = 0.5 + 0.5 * noise2(t * 2.4 + i * 0.9, i * 3.1);
        const v = clamp(0.06 + env * (0.75 * lobe + 0.25 * life * (0.3 + lobe)));
        const L = w * 0.025 + Lmax * v;
        const c = Math.cos(a), sn = Math.sin(a);
        ctx.strokeStyle = mix(color, accent, clamp(lobe * 1.2), 0.45 + 0.55 * v);
        ctx.beginPath();
        ctx.moveTo(cx + c * r0, cy + sn * r0);
        ctx.lineTo(cx + c * (r0 + L), cy + sn * (r0 + L));
        ctx.stroke();
      }
      ctx.fillStyle = alpha(color, 0.9);
      ctx.beginPath();
      ctx.arc(cx, cy, w * (0.05 + 0.012 * env), 0, TAU);
      ctx.fill();
    },
  },
  'HaloSpectrum',
);

export const haloSpectrumMeta: LoaderMeta = {
  id: 'halo-spectrum',
  name: 'Halo Spectrum',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A ring of rounded spectrum bars swells in two turning lobes around a glowing core.',
  tags: ['spectrum', 'radial', 'bars', 'ring', 'audio'],
  component: HaloSpectrum,
};
