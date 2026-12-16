import { createCanvasLoader, alpha, mix, fract, lerp, clamp, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { glow } from './_utils';
import { contact, slab, sphere } from './_material';

const P = 4.2;
const LINES = [0.82, 0.66, 0.4];

/** A thought bubble with hopping typing dots; the dots slide to the margin and stretch into lines of a reply, then fold back. */
export const ChatBubble = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const cx = w / 2, cy = h / 2 - 2 * u;
      const p = fract(t / P);
      const open = easeInOutCubic(smoothstep(0.28, 0.44, p)) * (1 - easeInOutCubic(smoothstep(0.82, 0.97, p)));
      const bw = lerp(42, 76, open) * u, bh = lerp(24, 48, open) * u;
      const bx = cx - bw / 2, by = cy - bh / 2;
      // soft glow, contact shadow, glass bubble
      glow(ctx, cx, cy, bw * 0.75, accent, 0.16 + 0.06 * open);
      contact(ctx, cx + 2 * u, by + bh + 4 * u, bw * 0.48, 3.5 * u, 0.4);
      const glass = (x: number, y: number, ww: number, hh: number, rr: number) => {
        const g = ctx.createLinearGradient(x, y, x + ww * 0.3, y + hh);
        g.addColorStop(0, mix(color, accent, 0.25, 0.22));
        g.addColorStop(1, mix(accent, '#000000', 0.4, 0.3));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(x, y, ww, hh, rr);
        ctx.fill();
        // top sheen
        const s = ctx.createLinearGradient(0, y, 0, y + hh * 0.5);
        s.addColorStop(0, 'rgba(255,255,255,0.14)');
        s.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = s;
        ctx.beginPath();
        ctx.roundRect(x, y, ww, hh * 0.5, [rr, rr, 0, 0]);
        ctx.fill();
        // rim: bright top edge, fading to a faint lower edge
        const e = ctx.createLinearGradient(0, y, 0, y + hh);
        e.addColorStop(0, alpha('#ffffff', 0.55));
        e.addColorStop(0.5, alpha(color, 0.14));
        e.addColorStop(1, alpha(color, 0.22));
        ctx.strokeStyle = e;
        ctx.lineWidth = 1.5 * u;
        ctx.beginPath();
        ctx.roundRect(x + 0.75 * u, y + 0.75 * u, ww - 1.5 * u, hh - 1.5 * u, Math.max(0, rr - 0.75 * u));
        ctx.stroke();
      };
      glass(bx, by, bw, bh, Math.min(bh / 2, 12 * u));
      // thought-tail
      for (const [ox, oy, r] of [[4.5, 4.2, 2.8], [0.5, 9.2, 1.8]] as const) {
        sphere(ctx, bx + ox * u + 4 * u * open, by + bh + oy * u, r * u, mix(color, accent, 0.35), { a: 0.75, spec: 0.5 });
      }
      // dots -> lines
      const r = 3.6 * u;
      const closed = smoothstep(0, 0.05, p) * (1 - smoothstep(0.22, 0.3, p));
      const left = bx + 10 * u;
      const maxW = bw - 20 * u;
      for (let i = 0; i < 3; i++) {
        const ph = fract((p * P) / 0.78 - i * 0.16);
        const hop = ph < 0.5 ? Math.sin((ph / 0.5) * Math.PI) : 0;
        const x = lerp(cx + (i - 1) * 10 * u, left + r, open);
        const y = lerp(cy, cy + (i - 1) * 12 * u, open) - hop * closed * 3.4 * u;
        const grow =
          easeInOutCubic(smoothstep(0.42 + i * 0.07, 0.6 + i * 0.07, p)) * (1 - easeInOutCubic(smoothstep(0.76 + (2 - i) * 0.02, 0.86 + (2 - i) * 0.02, p)));
        const len = 2 * r + grow * Math.max(0, maxW * LINES[i] - 2 * r);
        const live = Math.sin(Math.PI * clamp(grow)) ;
        const a = 0.45 + 0.55 * Math.max(hop * closed, open);
        slab(ctx, x - r, y - r, len, 2 * r, r, color, { a: a * 0.95, spec: 0.35, light: 0.3, dark: 0.3 });
        if (live > 0.02) {
          const tx = x - r + len - r;
          glow(ctx, tx, y, 8 * u, accent, 0.55 * live);
          sphere(ctx, tx, y, r, mix(color, accent, 0.9), { a: live, spec: 0.6 });
        }
        if (hop * closed > 0.05) glow(ctx, x, y, 7 * u, accent, 0.35 * hop * closed);
      }
    },
  },
  'ChatBubble',
);

export const chatBubbleMeta: LoaderMeta = {
  id: 'chat-bubble',
  name: 'Chat Bubble',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Typing dots in a thought bubble stretch into lines of a reply, then fold back.',
  tags: ['chat', 'message', 'bubble', 'streaming', 'typing'],
  component: ChatBubble,
};
