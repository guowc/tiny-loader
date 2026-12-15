import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { disc, glow } from './_utils';

const P = 2.3;
const SEG = 64;

/** A shaded planet rocks gently in its broad ring while a bright moon rides the ring, vanishing behind and sweeping in front. */
export const RingedPlanet = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2;
      const Rp = w * 0.17, Rr = w * 0.38;
      const tilt = -0.35 + 0.12 * Math.sin((TAU * t) / (P * 2)); // slow eased rock
      const flat = 0.3 + 0.06 * Math.cos((TAU * t) / (P * 2));
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const ring = (a: number): [number, number, number] => {
        const x = Math.cos(a) * Rr, y = Math.sin(a) * Rr * flat;
        return [cx + x * ct - y * st, cy + x * st + y * ct, Math.sin(a)];
      };
      const ma = (TAU * t) / P + 0.3 * Math.sin((TAU * t) / P); // moon angle, eased (fast in front)

      const drawRing = (front: boolean) => {
        ctx.lineCap = 'butt';
        for (let i = 0; i < SEG; i++) {
          const a0 = (i / SEG) * TAU, a1 = ((i + 1) / SEG) * TAU;
          const p0 = ring(a0), p1 = ring(a1);
          if ((p0[2] + p1[2] > 0) !== front) continue;
          const d = (((ma - a0) % TAU) + TAU) % TAU;
          const tr = d < 1.8 ? Math.pow(1 - d / 1.8, 2) : 0;
          const depth = 0.6 + 0.4 * ((p0[2] + 1) / 2);
          ctx.strokeStyle = mix(color, accent, tr, (0.22 + 0.6 * tr) * depth);
          ctx.lineWidth = w * (0.035 + 0.012 * tr);
          ctx.beginPath();
          ctx.moveTo(p0[0], p0[1]);
          ctx.lineTo(p1[0], p1[1]);
          ctx.stroke();
        }
        const m = ring(ma);
        if (m[2] > 0 === front) {
          const s = 0.8 + 0.2 * ((m[2] + 1) / 2);
          glow(ctx, m[0], m[1], w * 0.11 * s, accent, 0.5 * s);
          disc(ctx, m[0], m[1], w * 0.04 * s, mix(accent, '#ffffff', 0.45));
        }
      };

      drawRing(false);
      glow(ctx, cx, cy, Rp * 1.9, accent, 0.28);
      const g = ctx.createRadialGradient(cx - Rp * 0.4, cy - Rp * 0.45, 0, cx, cy, Rp * 1.1);
      g.addColorStop(0, mix(color, '#ffffff', 0.6));
      g.addColorStop(0.6, mix(color, accent, 0.55));
      g.addColorStop(1, mix(accent, '#000000', 0.45));
      disc(ctx, cx, cy, Rp, g);
      // the ring's shadow band across the planet
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, Rp, 0, TAU);
      ctx.clip();
      ctx.strokeStyle = alpha('#000000', 0.22);
      ctx.lineWidth = w * 0.03;
      ctx.beginPath();
      ctx.ellipse(cx, cy + Rp * 0.18, Rr * 0.95, Rr * flat * 0.95, tilt, 0, Math.PI);
      ctx.stroke();
      ctx.restore();
      drawRing(true);
    },
  },
  'RingedPlanet',
);

export const ringedPlanetMeta: LoaderMeta = {
  id: 'orbit-ringed-planet',
  name: 'Ringed Planet',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A shaded planet rocks in its broad ring while a bright moon rides it, vanishing behind and sweeping in front.',
  tags: ['planet', 'ring', 'saturn', 'moon', '3d'],
  component: RingedPlanet,
};
