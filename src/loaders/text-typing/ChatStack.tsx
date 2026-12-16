import { createCanvasLoader, alpha, mix, clamp, easeInOutCubic, type LoaderMeta } from '../../lib';
import { backOut, glow, hash } from './_utils';
import { contact, slab } from './_material';

const M = 1.15; // seconds per message
const SP = 19, BH = 14, L = 17, R = 83;

/** A conversation scrolls: each new bubble pops in at the bottom with a springy scale while older ones glide up and fade. */
export const ChatStack = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const cy = h / 2;
      const s = t / M + 20;
      const k = Math.floor(s), f = s - k;
      const sc = k - 1 + easeInOutCubic(clamp(f / 0.45));
      for (let j = k - 3; j <= k; j++) {
        // three rows at cy-SP, cy, cy+SP; the newest pops in place while the others glide up
        const yy = j === k ? cy + SP * u : cy + (j - sc + 1) * SP * u;
        const fade = clamp(1 - (cy - SP * u - yy) / (SP * u));
        if (fade <= 0) continue;
        const out = j % 2 === 1;
        const bw = (30 + 26 * hash(j, 3)) * u, bh = BH * u;
        const pop = j === k ? backOut(clamp((f - 0.22) / 0.5), 2.2) : 1;
        if (pop <= 0) continue;
        const ax = out ? R * u : L * u; // anchor corner (bottom outer)
        const ay = yy + bh / 2;
        ctx.save();
        ctx.translate(ax, ay);
        ctx.scale(pop, pop);
        const x = out ? -bw : 0;
        const rr = 7 * u, tip = 2 * u;
        const radii = out ? [rr, rr, tip, rr] : [rr, rr, rr, tip];
        const fresh = j === k ? 1 - clamp((f - 0.5) / 0.5) * 0.6 : 0;
        contact(ctx, x + bw / 2, 1.2 * u, bw * 0.5, 2.6 * u, 0.32 * fade);
        if (out) {
          glow(ctx, x + bw / 2, -bh / 2, bw * 0.7, accent, (0.2 + 0.25 * fresh) * fade);
          slab(ctx, x, -bh, bw, bh, radii, mix(accent, '#ffffff', 0.12 * fresh), { a: (0.85 + 0.15 * fresh) * fade, spec: 0.3, light: 0.3, dark: 0.3 });
        } else slab(ctx, x, -bh, bw, bh, radii, mix(color, accent, 0.12 * fresh), { a: (0.3 + 0.14 * fresh) * fade, spec: 0.18, light: 0.2, dark: 0.2 });
        // a single text line inside each bubble
        ctx.fillStyle = out ? alpha('#ffffff', 0.55 * fade) : alpha(color, 0.5 * fade);
        const lw = bw - 12 * u;
        ctx.beginPath();
        ctx.roundRect(x + 6 * u, -bh / 2 - 1.6 * u, lw * (0.6 + 0.4 * hash(j, 7)), 3.2 * u, 1.6 * u);
        ctx.fill();
        ctx.restore();
      }
    },
  },
  'ChatStack',
);

export const chatStackMeta: LoaderMeta = {
  id: 'chat-stack',
  name: 'Chat Stack',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'New chat bubbles pop in with a springy scale while the conversation glides upward.',
  tags: ['chat', 'conversation', 'bubbles', 'messages', 'scroll'],
  component: ChatStack,
};
