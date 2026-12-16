import { createCanvasLoader, alpha, mix, clamp, lerp, easeInOutCubic, type LoaderMeta } from '../../lib';
import { glow, hash } from './_utils';
import { slab } from './_material';

const D = 1.15; // seconds per line
const LS = 16, LH = 8.5, GAP = 3.5, X0 = 16, MAXW = 68;

/** Word widths (in 100-units) for line k. Every fourth line ends a paragraph and is shorter. */
const lineWords = (k: number) => {
  const n = k % 4 === 3 ? 2 : 2 + Math.floor(hash(k, 2) * 2);
  const total = MAXW * (k % 4 === 3 ? 0.5 : 0.8 + 0.2 * hash(k, 1)) - GAP * (n - 1);
  const ws: number[] = [];
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const v = 0.8 + hash(k, 10 + i);
    ws.push(v);
    sum += v;
  }
  return ws.map((v) => (v / sum) * total);
};

/** A glowing caret writes word after word; finished lines scroll up smoothly as the caret swoops back to the margin. */
export const CaretStream = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const cy = h / 2;
      const s = t / D + 8;
      const k = Math.floor(s), f = s - k;
      const scroll = easeInOutCubic(clamp(f / 0.3));
      const sc = k - 1 + scroll;
      const yOf = (j: number) => cy + (j - sc + 1) * LS * u;
      const fadeOf = (y: number) => clamp(1 - (Math.abs(y - cy) - LS * u) / (LS * u));
      const wp = clamp((f - 0.3) / 0.62);
      let caretX = X0 * u, caretY = yOf(k);
      let prevEnd = X0 * u;
      for (let j = k - 3; j <= k; j++) {
        const y = yOf(j);
        const a = fadeOf(y);
        const ws = lineWords(j);
        let x = X0 * u;
        const n = ws.length;
        const pos = j < k ? n : wp * n;
        const wi = Math.floor(pos);
        const wf = easeInOutCubic(pos - wi);
        for (let i = 0; i < n; i++) {
          const full = ws[i] * u;
          const ww = i < wi ? full : i === wi ? full * wf : 0;
          if (ww > 0.2 * u && a > 0.01) {
            const fresh = j === k && i === wi ? 1 - wf * 0.6 : 0;
            slab(ctx, x, y - (LH * u) / 2, ww, LH * u, (LH * u) / 2, mix(color, accent, fresh * 0.9), {
              a: a * (j === k ? 0.85 : 0.55),
              spec: 0.3,
              light: 0.25,
              dark: 0.3,
            });
          }
          if (ww > 0) {
            x += ww;
            if (j === k) caretX = x + 2 * u;
            if (i < wi) x += GAP * u;
          }
        }
        if (j === k - 1) prevEnd = x + 2 * u;
      }
      // carriage return: caret swoops from the end of the previous line to the margin
      if (f < 0.3) {
        const e = easeInOutCubic(f / 0.3);
        caretX = lerp(prevEnd, X0 * u - 2.5 * u, e);
        caretY = lerp(yOf(k - 1), yOf(k), e);
      } else if (wp <= 0) caretX = X0 * u - 2.5 * u;
      const ch = 14 * u, cw = 3.4 * u;
      glow(ctx, caretX, caretY, 12 * u, accent, 0.5);
      const cg = ctx.createLinearGradient(caretX - cw / 2, 0, caretX + cw / 2, 0);
      cg.addColorStop(0, mix(accent, '#ffffff', 0.45));
      cg.addColorStop(1, mix(accent, '#000000', 0.25));
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.roundRect(caretX - cw / 2, caretY - ch / 2, cw, ch, cw / 2);
      ctx.fill();
      ctx.fillStyle = alpha('#ffffff', 0.6);
      ctx.beginPath();
      ctx.roundRect(caretX - cw / 2 + 0.5 * u, caretY - ch / 2 + 1.2 * u, cw * 0.32, ch * 0.45, cw * 0.16);
      ctx.fill();
    },
  },
  'CaretStream',
);

export const caretStreamMeta: LoaderMeta = {
  id: 'caret-stream',
  name: 'Caret Stream',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glowing caret writes word after word while finished lines scroll smoothly upward.',
  tags: ['caret', 'streaming', 'typing', 'lines', 'chat'],
  component: CaretStream,
};
