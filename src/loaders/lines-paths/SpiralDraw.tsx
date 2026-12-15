import { createCanvasLoader, alpha, mix, clamp, easeInOutCubic, fract, TAU, type LoaderMeta } from '../../lib';

const PERIOD = 2.2;
const TURNS = 2;
const STEPS = 110;

/** A spiral unspools outward from the core, then winds back in from the rim. */
export const SpiralDraw = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.38, r0 = w * 0.05;
      const rot = -t * 0.9;
      const pt = (u: number): [number, number] => {
        const a = rot + u * TURNS * TAU;
        const r = r0 + (R - r0) * u;
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // guide
      ctx.strokeStyle = alpha(color, 0.09);
      ctx.lineWidth = Math.max(1, w * 0.04);
      ctx.beginPath();
      for (let i = 0; i <= STEPS; i++) {
        const [x, y] = pt(i / STEPS);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();

      const cyc = Math.floor(t / PERIOD);
      const p = fract(t / PERIOD);
      const head = easeInOutCubic(clamp(p / 0.66));
      const tail = easeInOutCubic(clamp((p - 0.34) / 0.66));
      // even cycles unspool outward from the core; odd cycles wind back in from the rim
      const inward = cyc % 2 === 1;
      const lo = inward ? 1 - head : tail, hi = inward ? 1 - tail : head;
      if (hi - lo < 0.002) return;
      const n = Math.max(2, Math.ceil((hi - lo) * STEPS));
      const lead = inward ? lo : hi; // leading end of the stroke
      // soft accent glow under the drawn stroke
      ctx.strokeStyle = alpha(accent, 0.16);
      ctx.lineWidth = w * 0.13;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const [x, y] = pt(lo + ((hi - lo) * i) / n);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
      const span = (u0: number, u1: number) => {
        const m = Math.max(2, Math.ceil((u1 - u0) * STEPS));
        ctx.beginPath();
        for (let i = 0; i <= m; i++) {
          const [x, y] = pt(u0 + ((u1 - u0) * i) / m);
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
      };
      // crisp body, then a brighter accent run near the leading end
      span(lo, hi);
      ctx.strokeStyle = mix(color, accent, 0.25, 0.85);
      ctx.lineWidth = Math.max(1.3, w * 0.055);
      ctx.stroke();
      const run = Math.min(hi - lo, 0.22);
      if (inward) span(lo, lo + run);
      else span(hi - run, hi);
      ctx.strokeStyle = accent;
      ctx.stroke();
      const [hx, hy] = pt(lead);
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, w * 0.13);
      g.addColorStop(0, alpha(accent, 0.6));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, w * 0.13, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix(accent, '#ffffff', 0.4);
      ctx.beginPath();
      ctx.arc(hx, hy, Math.max(1, w * 0.04), 0, TAU);
      ctx.fill();
    },
  },
  'SpiralDraw',
);

export const spiralDrawMeta: LoaderMeta = {
  id: 'spiral-draw',
  name: 'Spiral Draw',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A spiral stroke unspools outward from the core, then winds back in.',
  tags: ['spiral', 'stroke', 'draw', 'archimedean'],
  component: SpiralDraw,
};
