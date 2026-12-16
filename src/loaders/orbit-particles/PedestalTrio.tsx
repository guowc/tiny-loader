import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { glow, shadow, sphere } from './_utils';

const P = 2.6;
const N = 3;
const FLAT = 0.34;

/** Three glossy spheres float round a soft lit pedestal, bobbing as they pass in front and behind. */
export const PedestalTrio = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, base = h * 0.66, R = w * 0.29;
      const u = t / P;
      const spin = TAU * u + 0.22 * Math.sin(TAU * u * 3); // a gentle surge per sphere passing the front

      const pr = w * 0.22, ph = w * 0.05;
      const balls = Array.from({ length: N }, (_, i) => {
        const a = spin + (i * TAU) / N;
        const z = Math.sin(a);
        const s = 1 + 0.2 * z;
        const y = base - w * 0.24 + z * R * FLAT - w * 0.025 * Math.sin(a * 2);
        return { i, x: cx + Math.cos(a) * R, y, z, s, r: w * 0.085 * s };
      });
      balls.sort((a, b) => a.z - b.z);
      const drawBall = (b: (typeof balls)[number]) => {
        const front = 0.5 + 0.5 * b.z;
        const col = b.i === 0 ? accent : mix(color, accent, 0.2);
        if (b.i === 0) glow(ctx, b.x, b.y, b.r * 2.8, accent, 0.25 + 0.3 * front);
        sphere(ctx, b.x, b.y, b.r, col, { a: 0.8 + 0.2 * front });
      };

      shadow(ctx, cx, base + ph * 1.4, pr * 1.3, pr * FLAT * 1.15, 0.38);
      for (const b of balls) if (b.z < 0) drawBall(b);
      // pedestal: glossy elliptical puck with a lit top and shaded side
      const side = ctx.createLinearGradient(cx - pr, 0, cx + pr, 0);
      side.addColorStop(0, mix(color, '#000000', 0.5, 0.55));
      side.addColorStop(0.35, mix(color, '#ffffff', 0.1, 0.5));
      side.addColorStop(1, mix(color, '#000000', 0.6, 0.5));
      ctx.fillStyle = side;
      ctx.beginPath();
      ctx.ellipse(cx, base + ph, pr, pr * FLAT, 0, 0, Math.PI);
      ctx.lineTo(cx - pr, base);
      ctx.ellipse(cx, base, pr, pr * FLAT, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();
      const top = ctx.createLinearGradient(0, base - pr * FLAT, 0, base + pr * FLAT);
      top.addColorStop(0, mix(color, '#ffffff', 0.3, 0.42));
      top.addColorStop(1, mix(color, accent, 0.45, 0.3));
      ctx.fillStyle = top;
      ctx.beginPath();
      ctx.ellipse(cx, base, pr, pr * FLAT, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = alpha('#ffffff', 0.3);
      ctx.lineWidth = w * 0.01;
      ctx.beginPath();
      ctx.ellipse(cx, base, pr * 0.96, pr * FLAT * 0.9, 0, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      glow(ctx, cx, base, pr * 1.05, accent, 0.3);
      for (const b of balls) if (b.z >= 0) drawBall(b);
    },
  },
  'PedestalTrio',
);

export const pedestalTrioMeta: LoaderMeta = {
  id: 'orbit-pedestal-trio',
  name: 'Pedestal Trio',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Three glossy spheres float round a soft lit pedestal, passing in front of and behind it.',
  tags: ['spheres', 'pedestal', 'glossy', '3d', 'carousel'],
  component: PedestalTrio,
};
