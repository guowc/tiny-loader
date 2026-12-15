import { createCanvasLoader, mix, smoothstep, fract, easeInOutSine, type LoaderMeta } from '../../lib';
import { dot, glow } from './_utils';

const N = 72;
const GA = Math.PI * (3 - Math.sqrt(5));

/** A sunflower head in golden-angle order: seeds emerge at the centre and flow outward along its spirals. */
export const PhyllotaxisBloom = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2;
      const c = (w * 0.4) / Math.sqrt(N);
      // stepwise flow: each beat every seed moves one index outward, eased
      const st = t / 0.9;
      const s = Math.floor(st) + easeInOutSine(fract(st));
      glow(ctx, cx, cy, w * 0.3, accent, 0.4);
      const rot = -s * GA;
      for (let j = 0; j < N; j++) {
        const i = j + fract(s);
        const r = c * Math.sqrt(i + 0.5);
        const a = i * GA + rot + Math.floor(s) * GA;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        const born = smoothstep(0, 2, i);
        const die = 1 - smoothstep(N - 6, N, i);
        const q = i / N;
        dot(ctx, x, y, w * (0.012 + 0.026 * Math.sqrt(q)) * born, mix(accent, color, Math.sqrt(q), die * (0.5 + 0.5 * born)));
      }
    },
  },
  'PhyllotaxisBloom',
);

export const phyllotaxisBloomMeta: LoaderMeta = {
  id: 'phyllotaxis-bloom',
  name: 'Phyllotaxis Bloom',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Golden-angle seeds emerge at the centre and flow outward along sunflower spirals.',
  tags: ['phyllotaxis', 'golden-angle', 'sunflower', 'spiral'],
  component: PhyllotaxisBloom,
};
