import { createCanvasLoader, mix, alpha, clamp, easeInOutCubic, fract, TAU, type LoaderMeta } from '../../lib';

const N = 14;
const PERIOD = 1.5;

/** Radial spokes shoot outward and retract in a rotating, staggered wave. */
export const RadialBurst = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2;
      const r0 = w * 0.14, r1 = w * 0.45;
      const rot = t * 0.45;
      ctx.lineCap = 'round';
      for (let i = 0; i < N; i++) {
        const p = fract(t / PERIOD - i / N);
        const head = easeInOutCubic(clamp(p / 0.6));
        const tail = easeInOutCubic(clamp((p - 0.28) / 0.72));
        const a = rot + (i / N) * TAU;
        const ca = Math.cos(a), sa = Math.sin(a);
        // faint resting tick
        ctx.strokeStyle = alpha(color, 0.1);
        ctx.lineWidth = Math.max(0.8, w * 0.022);
        ctx.beginPath();
        ctx.moveTo(cx + ca * (r1 - w * 0.03), cy + sa * (r1 - w * 0.03));
        ctx.lineTo(cx + ca * r1, cy + sa * r1);
        ctx.stroke();
        const len = head - tail;
        if (len < 0.004) continue;
        const ra = r0 + (r1 - r0) * tail, rb = r0 + (r1 - r0) * head;
        const k = clamp(len * 2.2);
        ctx.strokeStyle = mix(color, accent, 1 - p, 0.25 + 0.75 * k);
        ctx.lineWidth = Math.max(1, w * (0.02 + 0.025 * k));
        ctx.beginPath();
        ctx.moveTo(cx + ca * ra, cy + sa * ra);
        ctx.lineTo(cx + ca * rb, cy + sa * rb);
        ctx.stroke();
      }
      // breathing core
      const b = 0.5 + 0.5 * Math.sin((t / PERIOD) * TAU);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r0 * 1.1);
      g.addColorStop(0, alpha(accent, 0.55 + 0.3 * b));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r0 * 1.1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, w * (0.028 + 0.01 * b), 0, TAU);
      ctx.fill();
    },
  },
  'RadialBurst',
);

export const radialBurstMeta: LoaderMeta = {
  id: 'radial-line-burst',
  name: 'Radial Burst',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Radial spokes shoot outward and retract in a rotating staggered wave.',
  tags: ['burst', 'spokes', 'radial', 'lines', 'sunburst'],
  component: RadialBurst,
};
