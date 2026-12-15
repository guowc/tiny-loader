import { createCanvasLoader, alpha, mix, pingPong, type LoaderMeta } from '../../lib';
import { glow } from './_utils';

/** An Apple-Intelligence-style edge glow: a luminous gradient sweeps around a squircle that breathes toward a circle. */
export const IntelligenceGlow = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2;
      const S = w * 0.32;
      const m = pingPong(t / 6);
      const rr = S * (0.42 + 0.58 * m);
      const shape = () => {
        ctx.beginPath();
        ctx.roundRect(cx - S, cy - S, S * 2, S * 2, rr);
      };
      // eased head angle: speeds through, lingers slightly
      const th = t * 2.4 + 0.55 * Math.sin(t * 1.2);
      const cg = (a: number) => {
        const g = ctx.createConicGradient(th + 0.05, cx, cy);
        g.addColorStop(0, alpha(accent, 0));
        g.addColorStop(0.35, alpha(accent, 0));
        g.addColorStop(0.62, alpha(color, 0.35 * a));
        g.addColorStop(0.9, alpha(accent, a));
        g.addColorStop(0.995, mix(accent, '#ffffff', 0.6, a));
        g.addColorStop(1, alpha(accent, 0));
        return g;
      };
      // faint track
      ctx.lineWidth = w * 0.026;
      ctx.strokeStyle = alpha(color, 0.12);
      shape();
      ctx.stroke();
      // soft wide glow layers
      ctx.lineJoin = 'round';
      ctx.strokeStyle = cg(0.18);
      ctx.lineWidth = w * 0.14;
      shape();
      ctx.stroke();
      ctx.strokeStyle = cg(0.35);
      ctx.lineWidth = w * 0.07;
      shape();
      ctx.stroke();
      // inner light near head
      const hr = S * (0.9 + 0.1 * m);
      glow(ctx, cx + Math.cos(th) * hr * 0.8, cy + Math.sin(th) * hr * 0.8, w * 0.26, accent, 0.28);
      // crisp edge
      ctx.strokeStyle = cg(1);
      ctx.lineWidth = w * 0.03;
      shape();
      ctx.stroke();
    },
  },
  'IntelligenceGlow',
);

export const intelligenceGlowMeta: LoaderMeta = {
  id: 'intelligence-glow',
  name: 'Intelligence Glow',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A luminous gradient sweeps around a squircle that slowly breathes toward a circle.',
  tags: ['glow', 'edge', 'apple-intelligence', 'gradient'],
  component: IntelligenceGlow,
};
