import { createCanvasLoader, mix, smoothstep, fract, easeInOutSine, type LoaderMeta } from '../../lib';
import { dot, glow } from './_utils';

const N = 89;
const GA = Math.PI * (3 - Math.sqrt(5));
const HOP = 13; // Fibonacci hop: seed j+13 sits almost straight outward from seed j (−12.4°)
const HOP_ANG = (() => {
  let a = (HOP * GA) % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  return a;
})();
const BEAT = 1.1;

/**
 * A sunflower head in golden-angle order. Each beat every seed glides along its 13-parastichy into the slot
 * thirteen places further out, so the pattern lands exactly on itself and the flow reads as a steady outward bloom.
 */
export const PhyllotaxisBloom = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2;
      const c = (w * 0.4) / Math.sqrt(N);
      const f = easeInOutSine(fract(t / BEAT));
      const rot = t * 0.12; // slow drift, independent of the beat so nothing cancels
      glow(ctx, cx, cy, w * 0.32, accent, 0.4);
      for (let j = 0; j < N; j++) {
        const i = j + f * HOP; // continuous seed index
        const r = c * Math.sqrt(i + 0.5);
        const a = j * GA + f * HOP_ANG + rot;
        // new seeds (j < HOP) fade in while they leave the centre; the last HOP seeds fade out as they leave the rim
        const born = j < HOP ? smoothstep(0, 0.7, f) : 1;
        const die = j >= N - HOP ? 1 - smoothstep(0.1, 0.9, f) : 1;
        if (die <= 0.001) continue;
        const q = Math.min(1, i / N);
        dot(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, w * (0.012 + 0.024 * Math.sqrt(q)) * (0.4 + 0.6 * born), mix(accent, color, Math.sqrt(q), die * born));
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
