import { createCanvasLoader, alpha, TAU, type LoaderMeta } from '../../lib';

/** A conic-gradient comet sweeping a ring, with a glowing round head. */
export const ConicComet = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.37, lw = w * 0.09;
      const u = t / 1.35;
      // the head surges and eases once per lap
      const a = TAU * u - 0.32 * Math.sin(TAU * u) - Math.PI / 2;
      const span = TAU * (0.58 + 0.16 * Math.sin(TAU * u - 0.6));
      ctx.lineWidth = lw;
      ctx.strokeStyle = alpha(color, 0.1);
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();

      const f = span / TAU;
      const g = ctx.createConicGradient(a - span, cx, cy);
      g.addColorStop(0, alpha(accent, 0));
      g.addColorStop(f * 0.6, alpha(accent, 0.55));
      g.addColorStop(f * 0.97, color);
      g.addColorStop(Math.min(1, f + 0.002), alpha(color, 0));
      g.addColorStop(1, alpha(color, 0));
      // soft glow copy
      ctx.save();
      ctx.filter = `blur(${(lw * 0.45).toFixed(2)}px)`;
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R, a - span, a);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = g;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.arc(cx, cy, R, a - span, a);
      ctx.stroke();

      const hx = cx + Math.cos(a) * R, hy = cy + Math.sin(a) * R;
      const gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, lw * 2.4);
      gr.addColorStop(0, alpha(accent, 0.6));
      gr.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(hx, hy, lw * 2.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(hx, hy, lw * 0.5, 0, TAU);
      ctx.fill();
    },
  },
  'ConicComet',
);

export const conicCometMeta: LoaderMeta = {
  id: 'conic-comet',
  name: 'Conic Comet',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A conic-gradient comet surges around the ring, trailing light from a glowing head.',
  tags: ['spinner', 'comet', 'gradient', 'glow'],
  component: ConicComet,
};
