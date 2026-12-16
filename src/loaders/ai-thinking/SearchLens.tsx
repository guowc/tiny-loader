import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { glow } from './_utils';
import { contact, shade, tint } from './_material';

const LINES: [number, number, number][] = [
  [37, 18, 82],
  [50, 18, 68],
  [63, 18, 76],
];
const LR = 14;

/** A glass loupe glides over three lines of text in a figure-eight, enlarging and lighting what it reads. */
export const SearchLens = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const th = t * 1.5 + 0.35 * Math.sin(t * 1.5);
      const lx = (50 + 20 * Math.sin(th)) * k;
      const ly = (50 + 10 * Math.sin(2 * th)) * k;
      const r = LR * k;
      const lines = (lw: number, fill: (y: number) => string | CanvasGradient) => {
        for (const [y, x0, x1] of LINES) {
          ctx.fillStyle = fill(y);
          ctx.beginPath();
          ctx.roundRect(x0 * k - lw / 2, y * k - lw / 2, (x1 - x0) * k + lw, lw, lw / 2);
          ctx.fill();
        }
      };
      const lw = w * 0.05;
      // text bars: soft embossed pills
      lines(lw, (y) => {
        const g = ctx.createLinearGradient(0, y * k - lw / 2, 0, y * k + lw / 2);
        g.addColorStop(0, alpha(color, 0.3));
        g.addColorStop(1, alpha(color, 0.16));
        return g;
      });
      const ha = Math.PI / 4 + 0.12 * Math.sin(th);
      const hx = Math.cos(ha), hy = Math.sin(ha);
      // lens shadow on the page
      contact(ctx, lx + 3 * k, ly + 5 * k, r * 1.15, r * 1.0, 0.35);
      glow(ctx, lx, ly, r * 1.9, accent, 0.38);
      // magnified view through the glass
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, TAU);
      const gl = ctx.createRadialGradient(lx - r * 0.3, ly - r * 0.35, 0, lx, ly, r);
      gl.addColorStop(0, alpha(tint(accent, 0.4), 0.28));
      gl.addColorStop(1, alpha(accent, 0.12));
      ctx.fillStyle = gl;
      ctx.fill();
      ctx.clip();
      ctx.translate(lx, ly);
      ctx.scale(1.55, 1.55);
      ctx.translate(-lx, -ly);
      lines(lw, () => mix(color, accent, 0.45));
      ctx.restore();
      // handle: tube with a highlight
      const h0 = r + w * 0.025, h1 = r + w * 0.13;
      ctx.lineCap = 'round';
      ctx.strokeStyle = shade(color, 0.35);
      ctx.lineWidth = w * 0.065;
      ctx.beginPath();
      ctx.moveTo(lx + hx * h0, ly + hy * h0);
      ctx.lineTo(lx + hx * h1, ly + hy * h1);
      ctx.stroke();
      ctx.strokeStyle = alpha(tint(color, 0.5), 0.75);
      ctx.lineWidth = w * 0.02;
      const ox = hy * w * 0.012, oy = -hx * w * 0.012;
      ctx.beginPath();
      ctx.moveTo(lx + hx * h0 + ox, ly + hy * h0 + oy);
      ctx.lineTo(lx + hx * h1 + ox, ly + hy * h1 + oy);
      ctx.stroke();
      // metal ring: lit top-left, shaded bottom-right
      const rg = ctx.createLinearGradient(lx - r, ly - r, lx + r, ly + r);
      rg.addColorStop(0, tint(color, 0.6));
      rg.addColorStop(0.5, color);
      rg.addColorStop(1, shade(color, 0.45));
      ctx.strokeStyle = rg;
      ctx.lineWidth = w * 0.038;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, TAU);
      ctx.stroke();
      // glass glint
      ctx.strokeStyle = alpha('#ffffff', 0.7);
      ctx.lineWidth = w * 0.018;
      ctx.beginPath();
      ctx.arc(lx, ly, r * 0.66, Math.PI * 1.08, Math.PI * 1.42);
      ctx.stroke();
      ctx.fillStyle = alpha('#ffffff', 0.6);
      ctx.beginPath();
      ctx.arc(lx + Math.cos(Math.PI * 1.58) * r * 0.66, ly + Math.sin(Math.PI * 1.58) * r * 0.66, w * 0.011, 0, TAU);
      ctx.fill();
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
  description: 'A glass loupe glides over lines of text, enlarging and lighting what it retrieves.',
  tags: ['search', 'retrieval', 'rag', 'lens'],
  component: SearchLens,
};
