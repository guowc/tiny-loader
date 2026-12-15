import { createCanvasLoader, mix, fract, smoothstep, easeInOutCubic, easeInOutQuint, type LoaderMeta } from '../../lib';
import { easeOutBack, glow } from './_utils';

const P = 2.3;
const L = 31;

/** Three bold bars fan out as an asterisk, fold into a single bar that flips over, then spring open again. */
export const AsteriskFold = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2;
      const n = Math.floor(t / P), p = fract(t / P);
      const flip = easeInOutQuint(smoothstep(0.42, 0.66, p));
      const base = (n + flip) * Math.PI - Math.PI / 2;
      const folded = Math.sin(Math.PI * smoothstep(0.3, 0.78, p));
      glow(ctx, cx, cy, w * 0.42, accent, 0.18 + 0.3 * folded);
      ctx.lineCap = 'round';
      const order = [2, 1, 0];
      for (const i of order) {
        const close = easeInOutCubic(smoothstep(0.1 + i * 0.05, 0.4 + i * 0.03, p));
        const open = easeOutBack(smoothstep(0.66 + i * 0.04, 0.95 + i * 0.015, p), 1.9);
        const f = close * (1 - open);
        const ang = base + (i * Math.PI) / 3 * (1 - f);
        const dx = Math.cos(ang) * L * (w / 100), dy = Math.sin(ang) * L * (w / 100);
        const g = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
        const c = i === 0 ? accent : mix(color, accent, i === 1 ? 0.15 : 0.4);
        g.addColorStop(0, c);
        g.addColorStop(0.5, i === 0 ? mix(accent, '#ffffff', 0.25) : color);
        g.addColorStop(1, c);
        ctx.strokeStyle = g;
        ctx.lineWidth = w * 0.09;
        ctx.beginPath();
        ctx.moveTo(cx - dx, cy - dy);
        ctx.lineTo(cx + dx, cy + dy);
        ctx.stroke();
      }
    },
  },
  'AsteriskFold',
);

export const asteriskFoldMeta: LoaderMeta = {
  id: 'asterisk-fold',
  name: 'Asterisk Fold',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three bold bars fold an asterisk into one bar, flip it over, and spring back open.',
  tags: ['asterisk', 'fold', 'spring', 'claude'],
  component: AsteriskFold,
};
