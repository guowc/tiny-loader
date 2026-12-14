import { createCanvasLoader, parseColor, smoothstep, TAU, type LoaderMeta } from '../../lib';

type S = { cv: HTMLCanvasElement | null; img: ImageData | null; res: number; bx: Float32Array };
const NB = 5;

/** Liquid metaballs orbit, merge into one droplet and split apart again. */
export const Metaballs = createCanvasLoader<S>(
  {
    init: () => ({ cv: null, img: null, res: 0, bx: new Float32Array(NB * 3) }),
    draw: ({ ctx, t, w, color, accent }, s) => {
      const res = Math.min(ctx.canvas.width, 180);
      if (!s.cv || s.res !== res) {
        s.cv = document.createElement('canvas');
        s.cv.width = s.cv.height = res;
        s.img = s.cv.getContext('2d')!.createImageData(res, res);
        s.res = res;
      }
      const img = s.img!;
      const data = img.data;
      const c1 = parseColor(color), c2 = parseColor(accent);
      // ball layout (grid units)
      const c = res / 2;
      const gather = Math.pow(0.5 + 0.5 * Math.cos(t * 1.1), 1.6); // 1 = merged, 0 = spread
      for (let i = 0; i < 4; i++) {
        const a = t * 0.8 + (i / 4) * TAU + 0.4 * Math.sin(t * 0.6 + i);
        const rr = res * (0.05 + 0.27 * (1 - gather) * (0.8 + 0.2 * Math.sin(t * 1.7 + i * 2)));
        s.bx[i * 3] = c + Math.cos(a) * rr;
        s.bx[i * 3 + 1] = c + Math.sin(a) * rr;
        s.bx[i * 3 + 2] = (res * (0.105 + 0.015 * Math.sin(t * 2 + i))) ** 2;
      }
      s.bx[12] = c + Math.sin(t * 0.9) * res * 0.03;
      s.bx[13] = c + Math.cos(t * 0.7) * res * 0.03;
      s.bx[14] = (res * 0.115) ** 2;
      const edge = 3 / res; // AA width in field units, roughly 1px
      let k = 0;
      for (let y = 0; y < res; y++) {
        for (let x = 0; x < res; x++) {
          let f = 0;
          for (let b = 0; b < NB * 3; b += 3) {
            const dx = x - s.bx[b], dy = y - s.bx[b + 1];
            f += s.bx[b + 2] / (dx * dx + dy * dy + 1);
          }
          const body = smoothstep(1 - edge * 4, 1 + edge * 4, f);
          const halo = 0.14 * smoothstep(0.45, 1, f);
          const a = Math.max(body, halo);
          const m = 0.7 * smoothstep(1.3, 4.5, f); // accent skin, cores glow toward primary
          data[k] = c2[0] + (c1[0] - c2[0]) * m;
          data[k + 1] = c2[1] + (c1[1] - c2[1]) * m;
          data[k + 2] = c2[2] + (c1[2] - c2[2]) * m;
          data[k + 3] = a * 255;
          k += 4;
        }
      }
      s.cv.getContext('2d')!.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(s.cv, 0, 0, w, w);
    },
  },
  'Metaballs',
);

export const metaballsMeta: LoaderMeta = {
  id: 'metaballs',
  name: 'Metaballs',
  category: 'fluid-organic',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Liquid metaballs orbit, melt into one droplet and split apart again.',
  tags: ['metaballs', 'liquid', 'merge', 'blob', 'field'],
  component: Metaballs,
};
