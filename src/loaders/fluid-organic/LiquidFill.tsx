import { createCanvasLoader, alpha, mix, pingPong, fract, TAU, type LoaderMeta } from '../../lib';

/** A glass orb fills and drains with sloshing layered waves and rising bubbles. */
export const LiquidFill = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.33;
      const level = 0.25 + 0.5 * pingPong(t / 5); // filled fraction
      const surf = cy + R - level * 2 * R;
      const tilt = 0.09 * Math.sin(t * 1.6);
      // soft glow behind the liquid
      const halo = ctx.createRadialGradient(cx, cy + R * 0.4, R * 0.2, cx, cy + R * 0.4, R * 1.5);
      halo.addColorStop(0, alpha(accent, 0.35));
      halo.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
      // glass
      ctx.lineWidth = w * 0.03;
      ctx.strokeStyle = alpha(color, 0.55);
      ctx.beginPath();
      ctx.arc(cx, cy, R + w * 0.05, 0, TAU);
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.clip();
      const wave = (amp: number, k: number, sp: number, ph: number) => {
        ctx.beginPath();
        ctx.moveTo(cx - R, cy + R);
        for (let i = 0; i <= 28; i++) {
          const x = cx - R + (i / 28) * 2 * R;
          const xr = (x - cx) / R;
          const y = surf + xr * tilt * R + amp * R * Math.sin(xr * k + t * sp + ph);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(cx + R, cy + R);
        ctx.closePath();
      };
      wave(0.07, 3.2, -2.4, 1.6);
      ctx.fillStyle = alpha(accent, 0.5);
      ctx.fill();
      wave(0.06, 2.6, 2.8, 0);
      const g = ctx.createLinearGradient(0, surf - R * 0.1, 0, cy + R);
      g.addColorStop(0, mix(accent, color, 0.55));
      g.addColorStop(1, accent);
      ctx.fillStyle = g;
      ctx.fill();
      // three bold bubbles rising
      for (let i = 0; i < 3; i++) {
        const u = fract(t * 0.55 + i / 3);
        const by = cy + R - u * (cy + R - surf + R * 0.05);
        const bx = cx + (i - 1) * R * 0.42 + Math.sin(t * 2.5 + i * 2) * R * 0.05;
        ctx.fillStyle = alpha(color, 0.8 * Math.sin(Math.PI * u));
        ctx.beginPath();
        ctx.arc(bx, by, w * (0.022 + 0.008 * Math.sin(Math.PI * u)), 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      // specular highlight
      ctx.strokeStyle = alpha('#ffffff', 0.45);
      ctx.lineCap = 'round';
      ctx.lineWidth = w * 0.028;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.78, Math.PI * 1.1, Math.PI * 1.35);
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
