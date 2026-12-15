import { createCanvasLoader, alpha, mix, fract, lerp, clamp, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { glow, pillPath } from './_utils';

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
      // soft glow + bubble
      glow(ctx, cx, cy, bw * 0.75, accent, 0.16 + 0.06 * open);
      ctx.fillStyle = mix(color, accent, 0.35, 0.09);
      ctx.strokeStyle = alpha(color, 0.32);
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, Math.min(bh / 2, 12 * u));
      ctx.fill();
      ctx.stroke();
      // thought-tail
      for (const [ox, oy, r] of [[4.5, 4.2, 2.6], [0.5, 9.2, 1.6]] as const) {
        ctx.beginPath();
        ctx.arc(bx + ox * u + 4 * u * open, by + bh + oy * u, r * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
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
        ctx.fillStyle = alpha(color, a * 0.9);
        pillPath(ctx, x - r, y - r, len, 2 * r);
        ctx.fill();
        if (live > 0.02) {
          const tx = x - r + len - r;
          glow(ctx, tx, y, 8 * u, accent, 0.55 * live);
          ctx.fillStyle = mix(color, accent, 0.9, live);
          ctx.beginPath();
          ctx.arc(tx, y, r, 0, Math.PI * 2);
          ctx.fill();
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
