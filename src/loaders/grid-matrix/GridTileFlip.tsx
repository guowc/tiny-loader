import { createCanvasLoader, alpha, mix, fract, clamp, easeInOutCubic, type LoaderMeta } from '../../lib';
import { glow, contactShadow } from './_utils';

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
          contactShadow(ctx, cx, cy + half * 1.05, half * (1 - 0.3 * spin), half * 0.28, 0.35 * (1 - 0.6 * spin));
          // top & bottom edges in 3D: y = ±half*cos, z = ±half*sin → perspective widths
          const yt = -half * c, zt = -half * sn;
          const yb = half * c, zb = half * sn;
          const st = F / (F + zt), sb = F / (F + zb);
          const back = c < 0;
          // facing the top-left light: tilting toward us (sn<0 on top edge) brightens, away darkens
          const lightF = 0.5 + 0.5 * -sn * (back ? -1 : 1);
          const base = back ? accent : mix(color, '#000000', 0.35);
          const ytop = cy + Math.min(yt * st, yb * sb), ybot = cy + Math.max(yt * st, yb * sb);
          const gr = ctx.createLinearGradient(cx - half, ytop, cx + half, ybot + 0.01);
          gr.addColorStop(0, mix(base, '#ffffff', 0.18 + 0.25 * lightF));
          gr.addColorStop(0.6, base);
          gr.addColorStop(1, mix(base, '#000000', 0.25 + 0.2 * (1 - lightF)));
          ctx.globalAlpha = back ? 0.75 + 0.25 * Math.abs(c) : 0.6 + 0.4 * Math.abs(c);
          ctx.fillStyle = gr;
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
          // specular band along the upper edge, rim light on the top edge
          const tH = ybot - ytop;
          if (tH > 1) {
            ctx.save();
            ctx.clip();
            const sp = ctx.createLinearGradient(0, ytop, 0, ytop + tH * 0.5);
            sp.addColorStop(0, alpha('#ffffff', 0.38 * (0.4 + 0.6 * lightF)));
            sp.addColorStop(1, alpha('#ffffff', 0));
            ctx.fillStyle = sp;
            ctx.fillRect(cx - half * 1.2, ytop, half * 2.4, tH * 0.5);
            ctx.restore();
            const tw = (yt * st < yb * sb ? x1 : x2) - rr * 0.4;
            ctx.strokeStyle = alpha('#ffffff', 0.5 * (0.3 + 0.7 * lightF));
            ctx.lineWidth = Math.max(0.6, 1.1 * u);
            ctx.beginPath();
            ctx.moveTo(cx - tw, ytop + 0.6 * u);
            ctx.lineTo(cx + tw, ytop + 0.6 * u);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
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
