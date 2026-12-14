import { createCanvasLoader, alpha, mix, fract, TAU, type LoaderMeta } from '../../lib';
import { hash, MONO } from './_utils';

const POOL = '01λΣπ∂∇+×<>/{}=#*';
const COLS = 7, ROWS = 9, TRAIL = 5;

/** Sparse columns of math glyphs drift down a round porthole, each head catching the accent. */
export const GlyphRain = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.42;
      const cell = (R * 2) / COLS, rh = (R * 2) / ROWS;
      const tiny = rh * 0.82 < 7; // glyphs become pixels at icon sizes
      ctx.font = `500 ${rh * 0.82}px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let c = 0; c < COLS; c++) {
        const speed = 3.2 + hash(c, 1) * 3;
        const span = (ROWS + TRAIL) * 0.75;
        const base = fract((t * speed) / span + hash(c, 2)) * span - 1;
        const x = cx - R + cell * (c + 0.5);
        for (let r = 0; r < ROWS; r++) {
          // two streams per column, half a span apart, so the porthole is never empty
          let d = base - r;
          if (d < -0.2 || d > TRAIL) d = base + span - r;
          if (d < -0.2 || d > TRAIL) continue;
          const a = d < 0 ? 1 + d * 5 : Math.pow(1 - d / TRAIL, 1.6);
          const y = cy - R + rh * (r + 0.5);
          const gi = Math.floor(hash(c * 13 + r, Math.floor(t * 5 + hash(c, r) * 5)) * POOL.length);
          ctx.fillStyle = d < 1 ? mix(color, accent, 0.65, Math.max(0, a)) : alpha(color, 0.7 * a);
          if (tiny) ctx.fillRect(x - rh * 0.22, y - rh * 0.22, rh * 0.44, rh * 0.44);
          else ctx.fillText(POOL[gi], x, y);
        }
      }
      // round porthole mask
      ctx.globalCompositeOperation = 'destination-in';
      const g = ctx.createRadialGradient(cx, cy, R * 0.68, cx, cy, R);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = alpha(color, 0.1);
      ctx.lineWidth = Math.max(0.6, w / 160);
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.98, 0, TAU);
      ctx.stroke();
    },
  },
  'GlyphRain',
);

export const glyphRainMeta: LoaderMeta = {
  id: 'glyph-rain',
  name: 'Glyph Rain',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Sparse columns of math glyphs drift down a round porthole with accent-lit heads.',
  tags: ['glyphs', 'rain', 'columns', 'symbols'],
  component: GlyphRain,
};
