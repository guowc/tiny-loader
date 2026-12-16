import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { disc, glow, sphere } from './_utils';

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
        // continuous banded ring half (no seams), brighter on the near side
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = mix(color, '#ffffff', front ? 0.2 : 0, front ? 0.42 : 0.24);
        ctx.lineWidth = w * 0.05;
        ctx.beginPath();
        let pen = false;
        for (let i = 0; i < SEG; i++) {
          const a0 = (i / SEG) * TAU, a1 = ((i + 1) / SEG) * TAU;
          const p0 = ring(a0), p1 = ring(a1);
          const vis = (p0[2] + p1[2] > 0) === front;
          if (vis) {
            if (!pen) ctx.moveTo(p0[0], p0[1]);
            ctx.lineTo(p1[0], p1[1]);
          }
          pen = vis;
        }
        ctx.stroke();
        // glowing wake behind the moon, in a few fading chunks
        ctx.lineCap = 'round';
        const CH = 6, SPAN = 1.7;
        for (let c = 0; c < CH; c++) {
          const k = 1 - c / CH;
          const aS = ma - (SPAN * (c + 1)) / CH, aE = ma - (SPAN * c) / CH;
          if ((ring((aS + aE) / 2)[2] > 0) !== front) continue;
          ctx.strokeStyle = mix(color, accent, 0.5 + 0.5 * k, 0.7 * k * k);
          ctx.lineWidth = w * 0.05;
          ctx.beginPath();
          for (let j = 0; j <= 4; j++) {
            const q = ring(aS + ((aE - aS) * j) / 4);
            if (j) ctx.lineTo(q[0], q[1]);
            else ctx.moveTo(q[0], q[1]);
          }
          ctx.stroke();
        }
        const m = ring(ma);
        if (m[2] > 0 === front) {
          const s = 0.8 + 0.2 * ((m[2] + 1) / 2);
          glow(ctx, m[0], m[1], w * 0.11 * s, accent, 0.5 * s);
          sphere(ctx, m[0], m[1], w * 0.048 * s, accent, { a: 0.7 + 0.3 * s });
        }
      };

      drawRing(false);
      glow(ctx, cx, cy, Rp * 1.9, accent, 0.28);
      const g = ctx.createRadialGradient(cx - Rp * 0.4, cy - Rp * 0.45, 0, cx, cy, Rp * 1.1);
      g.addColorStop(0, mix(color, '#ffffff', 0.6));
      g.addColorStop(0.6, mix(color, accent, 0.55));
      g.addColorStop(1, mix(accent, '#000000', 0.45));
      disc(ctx, cx, cy, Rp, g);
      // gloss: rim light + specular
      ctx.lineCap = 'round';
      ctx.strokeStyle = alpha('#ffffff', 0.4);
      ctx.lineWidth = w * 0.012;
      ctx.beginPath();
      ctx.arc(cx, cy, Rp * 0.9, Math.PI * 1.05, Math.PI * 1.55);
      ctx.stroke();
      const sg = ctx.createRadialGradient(cx - Rp * 0.38, cy - Rp * 0.45, 0, cx - Rp * 0.38, cy - Rp * 0.45, Rp * 0.35);
      sg.addColorStop(0, alpha('#ffffff', 0.65));
      sg.addColorStop(1, alpha('#ffffff', 0));
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(cx - Rp * 0.38, cy - Rp * 0.45, Rp * 0.35, Rp * 0.22, -0.7, 0, TAU);
      ctx.fill();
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
