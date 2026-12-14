import { createCanvasLoader, alpha, mix, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { hash } from './_utils';

const STEP = 0.72;
const MOVE = 0.32;

/** Autocomplete: ghost tokens wait past a blinking block cursor and are accepted one by one, sliding into solid text. */
export const GhostTokens = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cy = h / 2;
      const th = w * 0.075, gap = w * 0.03, cw = w * 0.045;
      const x0 = w * 0.52;
      const tw = (k: number) => w * (0.07 + 0.11 * hash(k, 2));
      const s = t / STEP + 20;
      const c = Math.floor(s), ph = s - c;
      const f = easeInOutCubic(smoothstep(0, MOVE, ph));
      const shift = f * (tw(c) + gap);
      // field
      const fx = w * 0.07, fw = w * 0.86, fh = w * 0.22;
      ctx.strokeStyle = alpha(color, 0.14);
      ctx.lineWidth = Math.max(0.6, w / 140);
      ctx.beginPath();
      ctx.roundRect(fx, cy - fh / 2, fw, fh, fh / 2);
      ctx.stroke();
      const fadeAt = (x: number, ww: number) => {
        const m = x + ww / 2;
        return smoothstep(fx + w * 0.03, fx + w * 0.17, m) * (1 - smoothstep(fx + fw - w * 0.17, fx + fw - w * 0.03, m));
      };
      const pill = (x: number, ww: number, ghost: number, fresh: number) => {
        const a = fadeAt(x, ww);
        if (a <= 0.01) return;
        ctx.beginPath();
        ctx.roundRect(x, cy - th / 2, ww, th, th / 2);
        if (ghost > 0.01) {
          ctx.setLineDash([th * 0.28, th * 0.22]);
          ctx.strokeStyle = alpha(color, 0.32 * a * ghost);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = mix(color, accent, fresh * 0.85, a * (0.08 * ghost + 0.62 * (1 - ghost)));
        ctx.fill();
      };
      // accepted tokens (left of cursor)
      let x = x0 - gap;
      for (let k = c - 1; k > c - 9 && x > fx; k--) {
        const ww = tw(k);
        x -= ww;
        pill(x - shift, ww, 0, k === c - 1 ? 1 - f : 0);
        x -= gap;
      }
      // the token crossing the cursor
      const wc = tw(c);
      const from = x0 + cw + gap, to = x0 - gap - wc;
      pill(from + (to - from) * f, wc, 1 - f, smoothstep(0.2, 0.8, f));
      // ghost tokens (right of cursor)
      x = from + wc + gap;
      for (let k = c + 1; k < c + 9 && x < fx + fw; k++) {
        const ww = tw(k);
        pill(x - shift, ww, 1, 0);
        x += ww + gap;
      }
      // cursor
      const blink = ph < MOVE ? 1 : 0.5 + 0.5 * Math.cos(((ph - MOVE) / (1 - MOVE)) * Math.PI * 2);
      ctx.fillStyle = alpha(accent, 0.25 + 0.7 * blink);
      ctx.beginPath();
      ctx.roundRect(x0, cy - th * 0.75, cw, th * 1.5, w * 0.008);
      ctx.fill();
    },
  },
  'GhostTokens',
);

export const ghostTokensMeta: LoaderMeta = {
  id: 'ghost-tokens',
  name: 'Ghost Tokens',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Ghost completion tokens are accepted one by one past a blinking block cursor.',
  tags: ['autocomplete', 'cursor', 'tokens', 'ghost', 'typing'],
  component: GhostTokens,
};
