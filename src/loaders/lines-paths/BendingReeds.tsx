import { createCanvasLoader, alpha, mix, clamp, TAU, type LoaderMeta } from '../../lib';

const N = 5;

/** Five rooted reeds bow and spring back as a gust of wind rolls across them. */
export const BendingReeds = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const gap = w * 0.15;
      const x0 = w / 2 - gap * 2;
      const root = h * 0.8, len = h * 0.56;
      const lw = Math.max(1.3, w * 0.032);
      ctx.lineCap = 'round';
      // soft ground line
      ctx.strokeStyle = alpha(color, 0.18);
      ctx.lineWidth = lw * 0.6;
      ctx.beginPath();
      ctx.moveTo(x0 - gap * 0.6, root);
      ctx.lineTo(x0 + gap * 4.6, root);
      ctx.stroke();
      for (let i = 0; i < N; i++) {
        // gust: a smooth travelling push, with a springy recoil behind it
        const ph = t * 2.6 - i * 0.55;
        const push = Math.pow(0.5 + 0.5 * Math.sin(ph), 3);
        const recoil = Math.sin(ph - 1.1) * 0.18;
        const bend = clamp(push - recoil * (1 - push), -0.3, 1);
        const bx = x0 + i * gap;
        const ang = bend * 0.75; // radians of tip lean
        const hgt = len * (0.82 + 0.18 * Math.sin(i * 1.9 + 0.6));
        const tx = bx + Math.sin(ang) * hgt;
        const ty = root - Math.cos(ang) * hgt;
        const qx = bx, qy = root - hgt * 0.55; // control keeps the base upright
        ctx.strokeStyle = alpha(accent, 0.25 * Math.max(0, bend));
        ctx.lineWidth = lw * 3;
        ctx.beginPath();
        ctx.moveTo(bx, root);
        ctx.quadraticCurveTo(qx, qy, tx, ty);
        ctx.stroke();
        ctx.strokeStyle = mix(color, accent, clamp(bend));
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(bx, root);
        ctx.quadraticCurveTo(qx, qy, tx, ty);
        ctx.stroke();
        ctx.fillStyle = mix(color, accent, clamp(bend * 1.3));
        ctx.beginPath();
        ctx.arc(tx, ty, lw * (1.05 + 0.35 * Math.max(0, bend)), 0, TAU);
        ctx.fill();
      }
    },
  },
  'BendingReeds',
);

export const bendingReedsMeta: LoaderMeta = {
  id: 'bending-reeds',
  name: 'Bending Reeds',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Five rooted reeds bow and spring back as a gust rolls across them.',
  tags: ['reeds', 'wind', 'bend', 'curves', 'organic'],
  component: BendingReeds,
};
