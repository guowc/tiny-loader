import { createCanvasLoader, mix, fract, smoothstep, easeInOutCubic, easeInOutQuint, type LoaderMeta } from '../../lib';
import { easeOutBack, glow } from './_utils';
import { shade, tint } from './_material';

const P = 2.3;
const L = 31;

/** Three glossy bars fan out as an asterisk, fold into a single bar that flips over, then spring open again. */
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
      const dpr = ctx.getTransform().a;
      const lw = w * 0.095;
      const order = [2, 1, 0];
      for (const i of order) {
        const close = easeInOutCubic(smoothstep(0.1 + i * 0.05, 0.4 + i * 0.03, p));
        const open = easeOutBack(smoothstep(0.66 + i * 0.04, 0.95 + i * 0.015, p), 1.9);
        const f = close * (1 - open);
        const ang = base + (i * Math.PI) / 3 * (1 - f);
        const dx = Math.cos(ang) * L * (w / 100), dy = Math.sin(ang) * L * (w / 100);
        const c = i === 0 ? accent : mix(color, accent, i === 1 ? 0.15 : 0.4);
        // body: cross-section shading, lit from the top-left regardless of bar angle
        const nx = -Math.sin(ang), ny = Math.cos(ang);
        const sgn = nx + ny > 0 ? 1 : -1; // normal pointing toward the shadow (bottom-right)
        const g = ctx.createLinearGradient(cx - nx * sgn * lw / 2, cy - ny * sgn * lw / 2, cx + nx * sgn * lw / 2, cy + ny * sgn * lw / 2);
        g.addColorStop(0, tint(c, 0.45));
        g.addColorStop(0.45, c);
        g.addColorStop(1, shade(c, 0.45));
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = w * 0.05 * dpr;
        ctx.shadowOffsetY = w * 0.025 * dpr;
        ctx.strokeStyle = g;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(cx - dx, cy - dy);
        ctx.lineTo(cx + dx, cy + dy);
        ctx.stroke();
        ctx.restore();
        // specular streak along the lit side
        const ox = -nx * sgn * lw * 0.2, oy = -ny * sgn * lw * 0.2;
        ctx.strokeStyle = `rgba(255,255,255,${i === 0 ? 0.5 : 0.42})`;
        ctx.lineWidth = lw * 0.22;
        ctx.beginPath();
        ctx.moveTo(cx - dx * 0.8 + ox, cy - dy * 0.8 + oy);
        ctx.lineTo(cx + dx * 0.8 + ox, cy + dy * 0.8 + oy);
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
  description: 'Three glossy bars fold an asterisk into one bar, flip it over, and spring back open.',
  tags: ['asterisk', 'fold', 'spring', 'claude'],
  component: AsteriskFold,
};
