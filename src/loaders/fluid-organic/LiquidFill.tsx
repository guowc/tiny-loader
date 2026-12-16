import { createCanvasLoader, alpha, mix, pingPong, fract, TAU, type LoaderMeta } from '../../lib';

/** A glass orb fills and drains with sloshing layered waves and rising bubbles. */
export const LiquidFill = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h * 0.48, R = w * 0.31;
      const level = 0.25 + 0.5 * pingPong(t / 5); // filled fraction
      const surf = cy + R - level * 2 * R;
      const tilt = 0.09 * Math.sin(t * 1.6);
      const light = mix(accent, '#ffffff', 0.5), deep = mix(accent, '#0a0614', 0.45);
      // contact shadow
      ctx.save();
      ctx.filter = `blur(${(w * 0.02).toFixed(1)}px)`;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + R + w * 0.1, R * 0.75, w * 0.025, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      // soft glow behind the liquid, breathing with the level
      const halo = ctx.createRadialGradient(cx, cy + R * 0.4, R * 0.2, cx, cy + R * 0.4, R * 1.45);
      halo.addColorStop(0, alpha(accent, 0.22 + 0.14 * level));
      halo.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
      // glass body: faint tinted fill, darker toward the far edge
      const gb = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R * 1.1);
      gb.addColorStop(0, alpha(color, 0.1));
      gb.addColorStop(1, alpha(color, 0.03));
      ctx.fillStyle = gb;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.clip();
      const wave = (amp: number, k: number, sp: number, ph: number, close: boolean) => {
        ctx.beginPath();
        for (let i = 0; i <= 28; i++) {
          const x = cx - R + (i / 28) * 2 * R;
          const xr = (x - cx) / R;
          const y = surf + xr * tilt * R + amp * R * Math.sin(xr * k + t * sp + ph);
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        if (close) {
          ctx.lineTo(cx + R, cy + R);
          ctx.lineTo(cx - R, cy + R);
          ctx.closePath();
        }
      };
      wave(0.07, 3.2, -2.4, 1.6, true);
      ctx.fillStyle = alpha(deep, 0.8);
      ctx.fill();
      wave(0.06, 2.6, 2.8, 0, true);
      const g = ctx.createLinearGradient(cx - R, surf - R * 0.1, cx + R * 0.4, cy + R);
      g.addColorStop(0, light);
      g.addColorStop(0.45, accent);
      g.addColorStop(1, deep);
      ctx.fillStyle = g;
      ctx.fill();
      // inner light: liquid glows from within
      const il = ctx.createRadialGradient(cx - R * 0.15, cy + R * 0.45, 0, cx - R * 0.15, cy + R * 0.45, R * 0.8);
      il.addColorStop(0, alpha('#ffffff', 0.28));
      il.addColorStop(1, alpha('#ffffff', 0));
      ctx.fillStyle = il;
      ctx.fill();
      // meniscus: bright surface line
      wave(0.06, 2.6, 2.8, 0, false);
      ctx.strokeStyle = alpha('#ffffff', 0.6);
      ctx.lineWidth = Math.max(1, w * 0.014);
      ctx.stroke();
      // three glossy bubbles rising
      for (let i = 0; i < 3; i++) {
        const u = fract(t * 0.55 + i / 3);
        const by = cy + R - u * (cy + R - surf + R * 0.05);
        const bx = cx + (i - 1) * R * 0.42 + Math.sin(t * 2.5 + i * 2) * R * 0.05;
        const br = w * (0.022 + 0.008 * Math.sin(Math.PI * u));
        const a = Math.sin(Math.PI * u);
        ctx.fillStyle = alpha(light, 0.45 * a);
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, TAU);
        ctx.fill();
        ctx.fillStyle = alpha('#ffffff', 0.9 * a);
        ctx.beginPath();
        ctx.arc(bx - br * 0.35, by - br * 0.35, br * 0.38, 0, TAU);
        ctx.fill();
      }
      // inner shadow of the glass on the far edge
      const is = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.25, R * 0.7, cx - R * 0.1, cy - R * 0.1, R * 1.15);
      is.addColorStop(0, 'rgba(0,0,0,0)');
      is.addColorStop(1, 'rgba(0,0,0,0.35)');
      ctx.fillStyle = is;
      ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      ctx.restore();
      // glass shell: thick ring lit top-left
      const rg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      rg.addColorStop(0, alpha('#ffffff', 0.95));
      rg.addColorStop(0.45, alpha(color, 0.55));
      rg.addColorStop(1, alpha(color, 0.25));
      ctx.lineWidth = w * 0.035;
      ctx.strokeStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, R + w * 0.018, 0, TAU);
      ctx.stroke();
      // specular highlights
      ctx.lineCap = 'round';
      ctx.strokeStyle = alpha('#ffffff', 0.6);
      ctx.lineWidth = w * 0.03;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.8, Math.PI * 1.08, Math.PI * 1.36);
      ctx.stroke();
      ctx.fillStyle = alpha('#ffffff', 0.75);
      ctx.beginPath();
      ctx.arc(cx - R * 0.2, cy - R * 0.72, w * 0.017, 0, TAU);
      ctx.fill();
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
