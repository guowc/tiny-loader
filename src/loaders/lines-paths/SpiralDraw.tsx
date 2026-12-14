import { createCanvasLoader, alpha, mix, clamp, easeInOutCubic, fract, TAU, type LoaderMeta } from '../../lib';

const PERIOD = 2.2;
const TURNS = 3.25;
const STEPS = 140;

/** A spiral unspools outward from the core, then winds back in from the rim. */
export const SpiralDraw = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.43, r0 = w * 0.04;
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
      ctx.lineWidth = Math.max(0.6, w * 0.012);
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
      let [x0, y0] = pt(lo);
      ctx.lineCap = 'butt';
      for (let i = 1; i <= n; i++) {
        const u = lo + ((hi - lo) * i) / n;
        const [x1, y1] = pt(u);
        const nearLead = 1 - Math.abs(u - lead) / (hi - lo); // 1 at leading end
        ctx.strokeStyle = mix(color, accent, nearLead, 0.15 + 0.85 * nearLead);
        ctx.lineWidth = Math.max(0.8, w * (0.02 + 0.04 * u));
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        x0 = x1;
        y0 = y1;
      }
      const [hx, hy] = pt(lead);
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, w * 0.09);
      g.addColorStop(0, alpha(accent, 0.6));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, w * 0.09, 0, TAU);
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
