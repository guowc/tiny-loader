import { createCanvasLoader, mix, fract, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { dot, glow, springPulse } from './_utils';

const H = 17;
const PINS = [-9, 0, 9];
const P = 2.0;

/** A compute chip: signals stream in along each side's pins in turn, and the core thumps with every arrival. */
export const ChipPulse = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const cx = 50 * k, cy = 50 * k;
      let energy = 0;
      ctx.lineCap = 'round';
      for (let s = 0; s < 4; s++) {
        const ph = fract(t / P - s / 4);
        const travel = easeInOutCubic(smoothstep(0, 0.3, ph));
        const lit = Math.sin(Math.PI * smoothstep(0, 0.42, ph));
        energy += springPulse(ph - 0.3, 7, 2.2);
        const ang = (s * Math.PI) / 2 - Math.PI / 2;
        const ux = Math.cos(ang), uy = Math.sin(ang);
        const vx = -uy, vy = ux;
        for (const o of PINS) {
          const r0 = (H + 3) * k, r1 = (H + 13) * k;
          const bx = cx + vx * o * k, by = cy + vy * o * k;
          ctx.strokeStyle = mix(color, accent, lit, 0.4 + 0.6 * lit);
          ctx.lineWidth = w * 0.032;
          ctx.beginPath();
          ctx.moveTo(bx + ux * r0, by + uy * r0);
          ctx.lineTo(bx + ux * r1, by + uy * r1);
          ctx.stroke();
          if (ph < 0.32) {
            const rr = r1 + (r0 - r1) * travel;
            dot(ctx, bx + ux * rr, by + uy * rr, w * 0.022, mix(accent, '#ffffff', 0.6));
          }
        }
      }
      const e = Math.max(-0.4, Math.min(1, energy));
      glow(ctx, cx, cy, w * 0.36, accent, 0.25 + 0.3 * Math.max(0, e));
      // package
      const sc = 1 + 0.05 * e;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.roundRect(-H * k, -H * k, 2 * H * k, 2 * H * k, 5 * k);
      ctx.fillStyle = mix(accent, '#000000', 0.62, 0.95);
      ctx.fill();
      ctx.lineWidth = w * 0.028;
      ctx.strokeStyle = color;
      ctx.stroke();
      // core
      const c = 7.5 * k * (1 + 0.14 * e);
      glow(ctx, 0, 0, c * 2.2, accent, 0.5 + 0.4 * Math.max(0, e));
      ctx.beginPath();
      ctx.roundRect(-c, -c, 2 * c, 2 * c, 2.5 * k);
      ctx.fillStyle = mix(accent, '#ffffff', 0.15 + 0.35 * Math.max(0, e));
      ctx.fill();
      ctx.restore();
    },
  },
  'ChipPulse',
);

export const chipPulseMeta: LoaderMeta = {
  id: 'chip-pulse',
  name: 'Chip Pulse',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Signals stream in along a chip’s pins side by side, and its core thumps on each arrival.',
  tags: ['chip', 'compute', 'gpu', 'pulse'],
  component: ChipPulse,
};
