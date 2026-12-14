import { createCanvasLoader, alpha, mix, easeInOutCubic, fract, TAU, type LoaderMeta } from '../../lib';

const P = 4.2;
const SPAN = 3 * TAU; // hypotrochoid R=5, r=3 closes after 3 turns
const N = 180;
const GROUP = 4;

/** A pen draws a five-petal spirograph, then its tail chases the head and erases it. */
export const SpirographTrail = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, S = (w * 0.4) / 3.4;
      const rot = t * 0.15;
      const c = Math.cos(rot), sn = Math.sin(rot);
      const at = (th: number): [number, number] => {
        const x = 2 * Math.cos(th) + 1.4 * Math.cos((2 / 3) * th);
        const y = 2 * Math.sin(th) - 1.4 * Math.sin((2 / 3) * th);
        return [cx + (x * c - y * sn) * S, cy + (x * sn + y * c) * S];
      };
      // ghost of the full figure
      ctx.strokeStyle = alpha(color, 0.05);
      ctx.lineWidth = Math.max(0.5, w / 160);
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const p = at((i / 240) * SPAN);
        if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
      }
      ctx.closePath();
      ctx.stroke();

      const cyc = Math.floor(t / P), u = fract(t / P);
      const head = easeInOutCubic(Math.min(1, u * 1.55));
      const tail = easeInOutCubic(Math.max(0, (u - 0.3) / 0.7));
      const base = cyc * SPAN;
      const h0 = base + head * SPAN, t0 = base + tail * SPAN;
      if (h0 - t0 < 1e-3) return;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const lw = Math.max(0.8, w / 52);
      for (let g = 0; g < N; g += GROUP) {
        const f = (g + GROUP / 2) / N; // 0 tail .. 1 head
        ctx.strokeStyle = alpha(mix(color, accent, 1 - f), 0.15 + 0.85 * f * f);
        ctx.lineWidth = lw * (0.45 + 0.55 * f);
        ctx.beginPath();
        for (let k = g; k <= Math.min(N, g + GROUP); k++) {
          const p = at(t0 + ((h0 - t0) * k) / N);
          if (k === g) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
        }
        ctx.stroke();
      }
      const [hx, hy] = at(h0);
      const gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, w * 0.09);
      gr.addColorStop(0, alpha(accent, 0.55));
      gr.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(hx, hy, w * 0.09, 0, TAU); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(hx, hy, lw * 0.85, 0, TAU); ctx.fill();
    },
  },
  'SpirographTrail',
);

export const spirographTrailMeta: LoaderMeta = {
  id: 'spirograph-trail',
  name: 'Spirograph Trail',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A pen draws a five-petal spirograph while its tail chases and erases it.',
  tags: ['spirograph', 'trail', 'hypotrochoid', 'draw'],
  component: SpirographTrail,
};
