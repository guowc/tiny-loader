import { createCanvasLoader, alpha, mix, clamp, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { hash } from './_utils';

const INDENT = [0, 1, 1, 2, 2, 1, 2, 1, 0, 1, 1, 0];
const RATE = 0.62; // seconds per line
const VIS = 5;

/** An editor writes syntax-coloured code blocks line by line and scrolls smoothly as it goes. */
export const CodeWriter = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const lh = w * 0.125, bh = w * 0.05, gap = w * 0.022;
      const left = w * 0.2, right = w * 0.86, top = h / 2 - (lh * (VIS - 1)) / 2;
      const pp = t / RATE + 8;
      const L = Math.floor(pp), f = pp - L;
      const scroll = L - 1 + easeInOutCubic(smoothstep(0, 0.22, f)) - (VIS - 2);
      const palette = [accent, alpha(color, 0.7), mix(color, accent, 0.45, 0.8), alpha(color, 0.35)];
      let caretX = left, caretY = 0;
      for (let k = L - VIS - 1; k <= L; k++) {
        const y = top + (k - scroll) * lh;
        const vis = smoothstep(top - lh * 0.9, top + lh * 0.2, y) * (1 - smoothstep(top + lh * (VIS - 1) + lh * 0.2, top + lh * VIS, y));
        if (vis <= 0.01) continue;
        // gutter
        ctx.fillStyle = alpha(color, 0.18 * vis);
        ctx.beginPath();
        ctx.roundRect(w * 0.1, y - bh * 0.35, w * 0.045, bh * 0.7, bh * 0.35);
        ctx.fill();
        const ind = INDENT[((k % 12) + 12) % 12];
        const n = 2 + Math.floor(hash(k, 3) * 3);
        const typed = k < L ? 1e9 : clamp(f * 1.3) * (right - left);
        let x = left + ind * w * 0.07;
        const comment = hash(k, 9) < 0.14;
        for (let j = 0; j < n; j++) {
          let tw = w * (0.05 + 0.13 * hash(k, j + 11));
          if (x + tw > right) tw = right - x;
          if (tw < w * 0.03) break;
          const start = x - left;
          const shown = clamp(typed - start, 0, tw);
          if (shown > 0.5) {
            ctx.fillStyle = comment ? alpha(color, 0.22 * vis) : palette[(j + Math.floor(hash(k, 5) * 2)) % 3];
            ctx.globalAlpha = comment ? 1 : vis;
            ctx.beginPath();
            ctx.roundRect(x, y - bh / 2, shown, bh, bh / 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
          if (k === L && shown > 0) caretX = x + shown;
          if (k === L && j === 0 && shown <= 0) caretX = x;
          x += tw + gap;
        }
        if (k === L) {
          caretY = y;
          if (typed <= 0) caretX = left + ind * w * 0.07;
        }
      }
      ctx.fillStyle = alpha(accent, 0.95);
      ctx.beginPath();
      ctx.roundRect(caretX + w * 0.012, caretY - lh * 0.34, Math.max(1, w * 0.016), lh * 0.68, w * 0.008);
      ctx.fill();
    },
  },
  'CodeWriter',
);

export const codeWriterMeta: LoaderMeta = {
  id: 'code-writer',
  name: 'Code Writer',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Syntax-coloured code blocks are typed line by line while the editor scrolls smoothly.',
  tags: ['code', 'editor', 'typing', 'syntax'],
  component: CodeWriter,
};
