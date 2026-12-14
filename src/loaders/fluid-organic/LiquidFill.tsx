import { createCanvasLoader, alpha, mix, pingPong, fract, TAU, type LoaderMeta } from '../../lib';

/** A glass orb fills and drains with sloshing layered waves and rising bubbles. */
export const LiquidFill = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.4;
      const level = 0.22 + 0.56 * pingPong(t / 7); // filled fraction
      const surf = cy + R - level * 2 * R;
      const tilt = 0.07 * Math.sin(t * 1.4);
      // glass
      ctx.lineWidth = Math.max(1, w * 0.022);
      ctx.strokeStyle = alpha(color, 0.25);
      ctx.beginPath();
      ctx.arc(cx, cy, R + w * 0.035, 0, TAU);
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.clip();
      ctx.fillStyle = alpha(accent, 0.05);
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      const wave = (amp: number, k: number, sp: number, ph: number) => {
        ctx.beginPath();
        ctx.moveTo(cx - R, cy + R);
        for (let i = 0; i <= 32; i++) {
          const x = cx - R + (i / 32) * 2 * R;
          const xr = (x - cx) / R;
          const y = surf + xr * tilt * R + amp * R * Math.sin(xr * k + t * sp + ph) + amp * 0.5 * R * Math.sin(xr * k * 1.7 - t * sp * 0.6 + ph);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(cx + R, cy + R);
        ctx.closePath();
      };
      wave(0.05, 4.2, -2.1, 1.3);
      ctx.fillStyle = alpha(accent, 0.45);
      ctx.fill();
      wave(0.045, 3.4, 2.6, 0);
      const g = ctx.createLinearGradient(0, surf - R * 0.1, 0, cy + R);
      g.addColorStop(0, mix(accent, color, 0.45, 0.95));
      g.addColorStop(1, alpha(accent, 0.95));
      ctx.fillStyle = g;
      ctx.fill();
      // bubbles
      for (let i = 0; i < 5; i++) {
        const u = fract(t * (0.35 + i * 0.07) + i * 0.37);
        const by = cy + R - u * (cy + R - surf);
        const bx = cx + (((i * 0.53) % 1) - 0.5) * R * 1.1 + Math.sin(t * 3 + i * 2) * R * 0.04;
        ctx.strokeStyle = alpha(color, 0.55 * Math.sin(Math.PI * u));
        ctx.lineWidth = Math.max(0.5, w * 0.008);
        ctx.beginPath();
        ctx.arc(bx, by, w * (0.012 + 0.008 * (i % 3)), 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      // specular highlight
      ctx.strokeStyle = alpha('#ffffff', 0.35);
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(0.8, w * 0.02);
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.82, Math.PI * 1.08, Math.PI * 1.32);
      ctx.stroke();
    },
  },
  'LiquidFill',
);

export const liquidFillMeta: LoaderMeta = {
  id: 'liquid-fill-orb',
  name: 'Liquid Fill',
  category: 'fluid-organic',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glass orb fills and drains with sloshing layered waves and rising bubbles.',
  tags: ['liquid', 'fill', 'wave', 'progress', 'bubbles'],
  component: LiquidFill,
};
