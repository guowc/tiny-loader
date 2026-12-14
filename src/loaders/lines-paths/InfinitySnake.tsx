import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';

const SEG = 56;

/** A tapered gradient snake glides endlessly along a lemniscate (∞) path. */
export const InfinitySnake = createCanvasLoader<{ pts: Float32Array }>(
  {
    init: () => ({ pts: new Float32Array((SEG + 1) * 2) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2, a = w * 0.4;
      const at = (u: number): [number, number] => {
        const sn = Math.sin(u), cs = Math.cos(u);
        const d = 1 + sn * sn;
        return [cx + (a * cs) / d, cy + (a * sn * cs) / d];
      };
      // faint track
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1, w * 0.045);
      ctx.strokeStyle = alpha(color, 0.08);
      ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const [x, y] = at((i / 96) * TAU);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();

      // snake: head speed eases a little (breathing length)
      const head = t * 2.6 + 0.35 * Math.sin(t * 1.3);
      const len = 2.1 + 0.6 * Math.sin(t * 1.3 + 1.2);
      for (let i = 0; i <= SEG; i++) {
        const [x, y] = at(head - len * (1 - i / SEG));
        s.pts[i * 2] = x;
        s.pts[i * 2 + 1] = y;
      }
      ctx.lineCap = 'butt';
      for (let i = 0; i < SEG; i++) {
        const k = (i + 1) / SEG;
        ctx.lineWidth = Math.max(0.8, w * (0.016 + 0.062 * Math.pow(k, 1.2)));
        ctx.strokeStyle = mix(color, accent, k, Math.pow(k, 1.3));
        ctx.beginPath();
        ctx.moveTo(s.pts[i * 2], s.pts[i * 2 + 1]);
        ctx.lineTo(s.pts[i * 2 + 2], s.pts[i * 2 + 3]);
        ctx.stroke();
      }
      // rounded glowing head
      const hx = s.pts[SEG * 2], hy = s.pts[SEG * 2 + 1];
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, w * 0.13);
      g.addColorStop(0, alpha(accent, 0.55));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, w * 0.13, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix(accent, '#ffffff', 0.35);
      ctx.beginPath();
      ctx.arc(hx, hy, Math.max(0.6, w * 0.031), 0, TAU);
      ctx.fill();
    },
  },
  'InfinitySnake',
);

export const infinitySnakeMeta: LoaderMeta = {
  id: 'infinity-snake',
  name: 'Infinity Snake',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A tapered gradient snake glides endlessly along an infinity path.',
  tags: ['infinity', 'lemniscate', 'path', 'gradient', 'snake'],
  component: InfinitySnake,
};
