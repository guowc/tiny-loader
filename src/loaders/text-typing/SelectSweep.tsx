import { createCanvasLoader, alpha, mix, clamp, lerp, easeInOutCubic, type LoaderMeta } from '../../lib';
import { glow } from './_utils';
import { groove, slab, sphere } from './_material';

const ROW = 1.35; // seconds per line
const ROWS = [
  { y: -9.5, words: [20, 13, 25] },
  { y: 9.5, words: [15, 27] },
];
const GAP = 4, X0 = 18, WH = 8.5, SH = 17;

/** A text selection inch-worms across two lines: its head leads, its tail catches up, words light as they are selected. */
export const SelectSweep = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const cy = h / 2;
      const s = t / ROW;
      const ri = Math.floor(s) % ROWS.length, f = s - Math.floor(s);
      const head = easeInOutCubic(clamp(f / 0.58));
      const tail = easeInOutCubic(clamp((f - 0.3) / 0.6));
      ROWS.forEach((row, r) => {
        const y = cy + row.y * u;
        const total = row.words.reduce((a, b) => a + b, 0) + GAP * (row.words.length - 1);
        const x0 = X0 * u, x1 = (X0 + total) * u;
        const active = r === ri;
        const sx0 = active ? lerp(x0 - 2 * u, x1 + 2 * u, tail) : 0;
        const sx1 = active ? lerp(x0 - 2 * u, x1 + 2 * u, head) : 0;
        const selW = sx1 - sx0;
        if (active && selW > 0.3 * u) {
          glow(ctx, (sx0 + sx1) / 2, y, Math.max(selW * 0.6, 10 * u), accent, 0.22);
          slab(ctx, sx0, y - (SH * u) / 2, selW, SH * u, Math.min(4 * u, selW / 2), accent, { a: 0.42, spec: 0.18, light: 0.3, dark: 0.25, rim: 0.6 });
        }
        // words: brighter where selected
        let x = x0;
        for (const ww of row.words) {
          const W = ww * u;
          groove(ctx, x, y - (WH * u) / 2, W, WH * u, (WH * u) / 2, color, 0.3);
          if (active && selW > 0) {
            const a = Math.max(x, sx0), b = Math.min(x + W, sx1);
            if (b > a) {
              ctx.save();
              ctx.beginPath();
              ctx.rect(a, y - WH * u, b - a, WH * 2 * u);
              ctx.clip();
              slab(ctx, x, y - (WH * u) / 2, W, WH * u, (WH * u) / 2, mix(color, '#ffffff', 0.4), { spec: 0.35, light: 0.3, dark: 0.22 });
              ctx.restore();
            }
          }
          x += W + GAP * u;
        }
        // selection handles
        if (active && selW > 0.3 * u) {
          const vis = Math.min(1, selW / (6 * u));
          for (const [hx, top] of [[sx0, true], [sx1, false]] as const) {
            const hy = top ? y - (SH * u) / 2 : y + (SH * u) / 2;
            ctx.fillStyle = alpha(accent, vis);
            ctx.beginPath();
            ctx.roundRect(hx - 1 * u, y - (SH * u) / 2, 2 * u, SH * u, u);
            ctx.fill();
            const ky = hy + (top ? -1.8 : 1.8) * u;
            glow(ctx, hx, ky, 7 * u, accent, 0.4 * vis);
            sphere(ctx, hx, ky, 3 * u, accent, { a: vis, spec: 0.7 });
          }
        }
      });
    },
  },
  'SelectSweep',
);

export const selectSweepMeta: LoaderMeta = {
  id: 'select-sweep',
  name: 'Select Sweep',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A text selection inch-worms across two lines, lighting each word it passes.',
  tags: ['selection', 'highlight', 'reading', 'text', 'handles'],
  component: SelectSweep,
};
