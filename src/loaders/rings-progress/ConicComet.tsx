import { createCanvasLoader, alpha, TAU, type LoaderMeta } from '../../lib';

/** A conic-gradient comet sweeping a ring, with a glowing head. */
export const ConicComet = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.36, lw = w * 0.075;
      // angle with a gentle surge so the sweep feels alive
      const a = TAU * (t / 1.5) + 0.35 * Math.sin(TAU * (t / 1.5)) - Math.PI / 2;
      const span = TAU * (0.62 + 0.14 * Math.sin(TAU * (t / 3)));
      ctx.lineWidth = lw;
      ctx.strokeStyle = alpha(color, 0.08);
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();

      const g = ctx.createConicGradient(a - span, cx, cy);
      const f = span / TAU;
      g.addColorStop(0, alpha(accent, 0));
      g.addColorStop(f * 0.55, alpha(accent, 0.45));
      g.addColorStop(f, color);
      g.addColorStop(Math.min(1, f + 0.001), alpha(color, 0));
      g.addColorStop(1, alpha(color, 0));
      ctx.strokeStyle = g;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.arc(cx, cy, R, a - span, a);
      ctx.stroke();

      const hx = cx + Math.cos(a) * R, hy = cy + Math.sin(a) * R;
      const gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, lw * 2.6);
      gr.addColorStop(0, alpha(accent, 0.55));
      gr.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(hx, hy, lw * 2.6, 0, TAU);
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
  description: 'A conic-gradient comet sweeps the ring, trailing light from a glowing head.',
  tags: ['spinner', 'comet', 'gradient', 'glow'],
  component: ConicComet,
};
