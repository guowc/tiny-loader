import { createCanvasLoader, alpha, mix, fract, type LoaderMeta } from '../../lib';
import { bump, glow, contactShadow } from './_utils';

const N = 4;
const PERIOD = 2.2;

/** Isometric 4×4 block field: columns rise and settle in a diagonal cascade, lit from above. */
export const IsoTileCascade = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const s = w * 0.074; // tile half-width along iso axes
      const cx = w / 2;
      const kx = s * Math.cos(Math.PI / 6) * 1.0, ky = s * 0.5 * 1.0;
      const gap = 0.12;
      const lw = Math.max(0.6, w / 150);
      ctx.lineJoin = 'round';
      // soft contact shadow under the whole field
      contactShadow(ctx, cx, h / 2 + s * 1.4, kx * N * 1.15, ky * N * 1.0, 0.35);
      // ambient pass: a soft accent glow travels under the risen blocks
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++) {
          const v = bump(fract(t / PERIOD - (i + j) * 0.085), 0.6);
          if (v < 0.05) continue;
          const gi = i - (N - 1) / 2, gj = j - (N - 1) / 2;
          glow(ctx, cx + (gi - gj) * kx * 2, h / 2 + (gi + gj) * ky * 2 + s * 0.85 - s * (0.35 + 1.25 * v), s * 2.4, accent, 0.3 * v);
        }
      // back-to-front by i+j
      for (let sum = 0; sum <= 2 * (N - 1); sum++)
        for (let i = 0; i < N; i++) {
          const j = sum - i;
          if (j < 0 || j >= N) continue;
          const v = bump(fract(t / PERIOD - sum * 0.085), 0.6);
          const zh = s * (0.35 + 1.25 * v);
          // tile center in grid space (centered)
          const gi = i - (N - 1) / 2, gj = j - (N - 1) / 2;
          const bx = cx + (gi - gj) * kx * 2;
          const byBase = h / 2 + (gi + gj) * ky * 2 + s * 0.85;
          const half = 1 - gap;
          // top face corners (iso diamond) lifted by zh
          const top = byBase - zh;
          const T: [number, number][] = [
            [bx, top - ky * 2 * half],
            [bx + kx * 2 * half, top],
            [bx, top + ky * 2 * half],
            [bx - kx * 2 * half, top],
          ];
          const tone = mix(color, accent, v * 0.9);
          // left face: lit side, gradient top → bottom
          const lg = ctx.createLinearGradient(0, T[3][1], 0, T[2][1] + zh);
          lg.addColorStop(0, mix(tone, '#ffffff', 0.1, 0.55 + 0.3 * v));
          lg.addColorStop(1, mix(tone, '#000000', 0.35, 0.45 + 0.3 * v));
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.moveTo(T[3][0], T[3][1]);
          ctx.lineTo(T[2][0], T[2][1]);
          ctx.lineTo(T[2][0], T[2][1] + zh);
          ctx.lineTo(T[3][0], T[3][1] + zh);
          ctx.closePath();
          ctx.fill();
          // right face: shadow side
          const rg = ctx.createLinearGradient(0, T[1][1], 0, T[2][1] + zh);
          rg.addColorStop(0, mix(tone, '#000000', 0.3, 0.45 + 0.3 * v));
          rg.addColorStop(1, mix(tone, '#000000', 0.6, 0.4 + 0.3 * v));
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(T[2][0], T[2][1]);
          ctx.lineTo(T[1][0], T[1][1]);
          ctx.lineTo(T[1][0], T[1][1] + zh);
          ctx.lineTo(T[2][0], T[2][1] + zh);
          ctx.closePath();
          ctx.fill();
          // top face: glossy, light from the back-left corner
          const tg = ctx.createLinearGradient(T[3][0], T[0][1], T[1][0], T[2][1]);
          tg.addColorStop(0, mix(tone, '#ffffff', 0.45 + 0.2 * v, 0.75 + 0.25 * v));
          tg.addColorStop(0.55, mix(tone, '#ffffff', 0.12 + 0.15 * v, 0.7 + 0.3 * v));
          tg.addColorStop(1, mix(tone, '#000000', 0.1, 0.7 + 0.3 * v));
          ctx.fillStyle = tg;
          ctx.beginPath();
          T.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.closePath();
          ctx.fill();
          // rim light on the two back edges of the top face
          ctx.lineWidth = lw * 1.2;
          ctx.strokeStyle = alpha('#ffffff', 0.25 + 0.45 * v);
          ctx.beginPath();
          ctx.moveTo(T[3][0], T[3][1]);
          ctx.lineTo(T[0][0], T[0][1]);
          ctx.lineTo(T[1][0], T[1][1]);
          ctx.stroke();
        }
    },
  },
  'IsoTileCascade',
);

export const isoTileCascadeMeta: LoaderMeta = {
  id: 'grid-iso-cascade',
  name: 'Iso Cascade',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Isometric blocks on a 4×4 grid rise and settle in a diagonal cascade, lit from above.',
  tags: ['isometric', 'blocks', 'cascade', '3d', 'tiles'],
  component: IsoTileCascade,
};
