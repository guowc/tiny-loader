import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { glow } from './_utils';

const LINES: [number, number, number][] = [
  [37, 18, 82],
  [50, 18, 68],
  [63, 18, 76],
];
const LR = 14;

/** A magnifying lens glides over three lines of text in a figure-eight, enlarging what it reads. */
export const SearchLens = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const th = t * 1.5 + 0.35 * Math.sin(t * 1.5);
      const lx = (50 + 20 * Math.sin(th)) * k;
      const ly = (50 + 10 * Math.sin(2 * th)) * k;
      const r = LR * k;
      ctx.lineCap = 'round';
      const lines = (lw: number, col: string) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        for (const [y, x0, x1] of LINES) {
          ctx.moveTo(x0 * k, y * k);
          ctx.lineTo(x1 * k, y * k);
        }
        ctx.stroke();
      };
      lines(w * 0.045, alpha(color, 0.22));
      glow(ctx, lx, ly, r * 1.9, accent, 0.4);
      // magnified view
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, TAU);
      ctx.fillStyle = alpha(accent, 0.16);
      ctx.fill();
      ctx.clip();
      ctx.translate(lx, ly);
      ctx.scale(1.55, 1.55);
      ctx.translate(-lx, -ly);
      lines(w * 0.045, mix(color, accent, 0.45));
      ctx.restore();
      // handle + ring
      const ha = Math.PI / 4 + 0.12 * Math.sin(th);
      const hx = Math.cos(ha), hy = Math.sin(ha);
      ctx.strokeStyle = color;
      ctx.lineWidth = w * 0.05;
      ctx.beginPath();
      ctx.moveTo(lx + hx * (r + w * 0.02), ly + hy * (r + w * 0.02));
      ctx.lineTo(lx + hx * (r + w * 0.12), ly + hy * (r + w * 0.12));
      ctx.stroke();
      ctx.lineWidth = w * 0.03;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, TAU);
      ctx.stroke();
      // glint
      ctx.strokeStyle = alpha('#ffffff', 0.55);
      ctx.lineWidth = w * 0.016;
      ctx.beginPath();
      ctx.arc(lx, ly, r * 0.68, Math.PI * 1.08, Math.PI * 1.42);
      ctx.stroke();
    },
  },
  'SearchLens',
);

export const searchLensMeta: LoaderMeta = {
  id: 'search-lens',
  name: 'Search Lens',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A magnifying lens glides over lines of text, enlarging what it retrieves.',
  tags: ['search', 'retrieval', 'rag', 'lens'],
  component: SearchLens,
};
