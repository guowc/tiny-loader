import { createCanvasLoader, alpha, mix, fract, clamp, easeInOutCubic, type LoaderMeta } from '../../lib';
import { glow } from './_utils';

const N = 4;
const C = 3.4; // two passes: flip to accent, flip back
const DUR = 0.2;

/** A 4×4 board of tiles flips over row by row in perspective, turning accent, then rolls back on the next pass. */
export const GridTileFlip = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const step = 18 * u, half = 7.6 * u;
      const ox = w / 2 - ((N - 1) * step) / 2, oy = h / 2 - ((N - 1) * step) / 2;
      const q = fract(t / C);
      const F = 4.5 * half; // perspective distance
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const d = j * 0.075 + i * 0.02;
          const a1 = easeInOutCubic(clamp((q - d) / DUR));
          const a2 = easeInOutCubic(clamp((q - 0.5 - d) / DUR));
          const th = Math.PI * (a1 + a2); // rotation about the tile's horizontal axis
          const cx = ox + i * step, cy = oy + j * step;
          const c = Math.cos(th), sn = Math.sin(th);
          const spin = Math.abs(sn);
          if (spin > 0.05) glow(ctx, cx, cy, half * 2.4, accent, 0.35 * spin);
          // top & bottom edges in 3D: y = ±half*cos, z = ±half*sin → perspective widths
          const yt = -half * c, zt = -half * sn;
          const yb = half * c, zb = half * sn;
          const st = F / (F + zt), sb = F / (F + zb);
          const back = c < 0;
          ctx.fillStyle = back
            ? mix(accent, '#ffffff', 0.1 * Math.abs(c), 0.5 + 0.5 * Math.abs(c))
            : alpha(color, 0.2 + 0.3 * Math.abs(c));
          const rr = Math.min(3 * u, Math.abs(yb - yt) / 2);
          ctx.beginPath();
          // trapezoid with lightly rounded look: draw as path
          const x1 = half * st, x2 = half * sb;
          ctx.moveTo(cx - x1 + rr * 0.4, cy + yt * st);
          ctx.lineTo(cx + x1 - rr * 0.4, cy + yt * st);
          ctx.quadraticCurveTo(cx + x1, cy + yt * st, cx + x1, cy + yt * st + Math.sign(yb - yt) * rr);
          ctx.lineTo(cx + x2, cy + yb * sb - Math.sign(yb - yt) * rr);
          ctx.quadraticCurveTo(cx + x2, cy + yb * sb, cx + x2 - rr * 0.4, cy + yb * sb);
          ctx.lineTo(cx - x2 + rr * 0.4, cy + yb * sb);
          ctx.quadraticCurveTo(cx - x2, cy + yb * sb, cx - x2, cy + yb * sb - Math.sign(yb - yt) * rr);
          ctx.lineTo(cx - x1, cy + yt * st + Math.sign(yb - yt) * rr);
          ctx.quadraticCurveTo(cx - x1, cy + yt * st, cx - x1 + rr * 0.4, cy + yt * st);
          ctx.closePath();
          ctx.fill();
        }
    },
  },
  'GridTileFlip',
);

export const gridTileFlipMeta: LoaderMeta = {
  id: 'grid-tile-flip',
  name: 'Tile Flip',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A 4×4 board flips over row by row in perspective, turning accent, then rolls back.',
  tags: ['tiles', 'flip', 'perspective', 'board', '3d'],
  component: GridTileFlip,
};
