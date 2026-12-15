import { createCanvasLoader, mix, fract, easeInOutSine, clamp, type LoaderMeta } from '../../lib';
import { glow } from './_utils';

const P = 2.6;
type V = [number, number];

/** An endless Sierpinski zoom: the top corner swells to become the whole triangle while new detail resolves. */
export const SierpinskiZoom = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const u = easeInOutSine(fract(t / P));
      const s = Math.pow(2, u);
      const top: V = [50 * k, 15 * k];
      const side = 78 * k * s;
      const h = (side * Math.sqrt(3)) / 2;
      const A: V = top, B: V = [top[0] - side / 2, top[1] + h], C: V = [top[0] + side / 2, top[1] + h];
      const minS = 4.9 * k;
      glow(ctx, 50 * k, 52 * k, w * 0.45, accent, 0.22);
      const fillTri = (a: V, b: V, c: V, alphaV: number) => {
        if (alphaV <= 0.01) return;
        const cy = (a[1] + b[1] + c[1]) / 3;
        const tint = clamp((cy / k - 15) / 70);
        ctx.fillStyle = mix(color, accent, 0.15 + 0.8 * tint, alphaV);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.lineTo(c[0], c[1]);
        ctx.closePath();
        ctx.fill();
      };
      const mid = (p: V, q: V): V => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const rec = (a: V, b: V, c: V, al: number) => {
        const sd = b[0] < c[0] ? c[0] - b[0] : b[0] - c[0];
        if (b[1] > w * 1.05 && a[1] > w * 1.05) return;
        const ab = mid(a, b), ac = mid(a, c), bc = mid(b, c);
        if (sd < minS * 2) {
          // crossfade: parent solid -> three children (centre hole opens)
          const v = clamp(sd / minS - 1);
          fillTri(a, ab, ac, al);
          fillTri(ab, b, bc, al);
          fillTri(ac, bc, c, al);
          fillTri(ab, bc, ac, al * (1 - v) * 0.999);
          return;
        }
        rec(a, ab, ac, al);
        rec(ab, b, bc, al);
        rec(ac, bc, c, al);
      };
      const ab = mid(A, B), ac = mid(A, C), bc = mid(B, C);
      rec(A, ab, ac, 1);
      const fade = 1 - u;
      rec(ab, B, bc, fade);
      rec(ac, bc, C, fade);
    },
  },
  'SierpinskiZoom',
);

export const sierpinskiZoomMeta: LoaderMeta = {
  id: 'sierpinski-zoom',
  name: 'Sierpinski Zoom',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'An endless Sierpinski zoom where the top corner swells to become the whole.',
  tags: ['fractal', 'sierpinski', 'zoom', 'self-similar'],
  component: SierpinskiZoom,
};
