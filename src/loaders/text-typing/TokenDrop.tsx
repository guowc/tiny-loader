import { createCanvasLoader, mix, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { glow } from './_utils';
import { contact, groove, slab } from './_material';

const C = 2.7;
const WS = [19, 12, 23, 14];
const GAP = 3.5, TH = 12;
const T0 = [0, 0.42, 0.84, 1.26];
const FALL = 0.34;

/** Tokens fall one by one onto a line, landing with a squash and an accent flash; the finished phrase floats up and away. */
export const TokenDrop = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const cy = h / 2 + 6 * u;
      const tt = ((t % C) + C) % C;
      const total = WS.reduce((a, b) => a + b, 0) + GAP * (WS.length - 1);
      // send-off of the finished phrase
      const send = easeInOutCubic(smoothstep(1.95, 2.45, tt));
      const lift = send * 16 * u;
      const fadeOut = 1 - send;
      // shelf: a solid recessed groove the tokens land on
      const shelfY = cy + (TH / 2 + 1.5) * u;
      groove(ctx, 50 * u - (total / 2 + 5) * u, shelfY, (total + 10) * u, 5 * u, 2.5 * u, color, 0.13);
      let x = 50 * u - (total / 2) * u;
      WS.forEach((ww, i) => {
        const W = ww * u;
        const lt = tt - T0[i];
        if (lt < 0) {
          x += W + GAP * u;
          return;
        }
        let y = cy, sx = 1, sy = 1, a = 1;
        if (lt < FALL) {
          const q = lt / FALL;
          y = cy - (1 - q * q) * 36 * u; // gravity: accelerate into the line
          a = smoothstep(0, 0.35, q);
          sy = 1 + 0.18 * q; // stretch while falling
          sx = 1 - 0.08 * q;
        } else {
          const q = lt - FALL;
          const sq = Math.sin(q * Math.PI * 5) * Math.exp(-q * 9) * 0.32;
          sy = 1 - sq;
          sx = 1 + sq * 0.5;
          y = cy - Math.max(0, Math.sin(q * Math.PI * 5)) * Math.exp(-q * 9) * 2.5 * u;
        }
        y -= lift;
        a *= fadeOut;
        const landed = lt >= FALL ? 1 - smoothstep(0, 0.6, lt - FALL) : 0;
        const fresh = lt < FALL ? 1 : landed;
        const cxw = x + W / 2;
        const ww2 = W * sx, hh = TH * u * sy;
        // contact shadow on the shelf: tightens and darkens as the token nears
        const near = 1 - Math.min(1, (cy - (y + lift)) / (36 * u));
        contact(ctx, cxw, shelfY + 1 * u, (W / 2) * (0.6 + 0.45 * near), 2.4 * u, 0.4 * near * a);
        if (landed > 0.01) glow(ctx, cxw, y, W * 0.9, accent, 0.45 * landed * a);
        slab(ctx, cxw - ww2 / 2, y + (TH * u) / 2 - hh, ww2, hh, Math.min(hh, ww2) / 2, mix(color, accent, fresh * 0.9), {
          a: a * (0.8 + 0.2 * fresh),
          spec: 0.35,
          light: 0.3,
          dark: 0.3,
        });
        x += W + GAP * u;
      });
    },
  },
  'TokenDrop',
);

export const tokenDropMeta: LoaderMeta = {
  id: 'token-drop',
  name: 'Token Drop',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Tokens fall onto a line one by one, landing with a squash and an accent flash.',
  tags: ['tokens', 'gravity', 'squash', 'streaming', 'physics'],
  component: TokenDrop,
};
