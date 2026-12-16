import { createCanvasLoader, alpha, clamp, easeInOutCubic, fract, TAU, type LoaderMeta } from '../../lib';
import { glow, shade, tint } from './_material';

const P = 3.4;

/** A glass donut fills up with sloshing liquid like a progress ring, glows when full, then drains. */
export const LiquidDonut = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.32, lw = w * 0.19;
      const ro = R + lw / 2, ri = R - lw / 2;
      const p = fract(t / P);
      const fill = easeInOutCubic(clamp(p / 0.5));
      const drain = easeInOutCubic(clamp((p - 0.62) / 0.38));
      const level = 0.06 + 0.94 * (fill - drain * fill);
      // slosh grows with how fast the level moves
      const v = Math.abs(Math.sin(Math.PI * clamp(p / 0.5))) * (p < 0.5 ? 1 : 0) + Math.abs(Math.sin(Math.PI * clamp((p - 0.62) / 0.38))) * (p > 0.62 ? 1 : 0);
      const amp = w * (0.012 + 0.03 * v);
      const full = clamp((level - 0.85) / 0.15);
      const annulus = () => {
        ctx.beginPath();
        ctx.arc(cx, cy, ro, 0, TAU);
        ctx.arc(cx, cy, ri, 0, TAU, true);
      };
      glow(ctx, cx, cy, ro * 1.25, accent, 0.1 + 0.25 * full);
      // glass tube body
      annulus();
      ctx.fillStyle = alpha(color, 0.09);
      ctx.fill();
      ctx.save();
      annulus();
      ctx.clip();
      // inner tube shading (darker toward the hole and the outer wall)
      const ts = ctx.createRadialGradient(cx, cy, ri, cx, cy, ro);
      ts.addColorStop(0, 'rgba(0,0,0,0.35)');
      ts.addColorStop(0.35, 'rgba(0,0,0,0)');
      ts.addColorStop(0.8, 'rgba(0,0,0,0)');
      ts.addColorStop(1, 'rgba(0,0,0,0.25)');
      ctx.fillStyle = ts;
      ctx.fillRect(cx - ro, cy - ro, 2 * ro, 2 * ro);
      // liquid
      const yb = cy + ro, H = 2 * ro;
      const ys = yb - level * H;
      const surf = (x: number) =>
        ys + amp * Math.sin((x / w) * 9 + t * 5.2) + amp * 0.6 * Math.sin((x / w) * 5.3 - t * 3.7);
      const n = 24, x0 = cx - ro, x1 = cx + ro;
      ctx.beginPath();
      ctx.moveTo(x0, yb + 2);
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        ctx.lineTo(x, surf(x));
      }
      ctx.lineTo(x1, yb + 2);
      ctx.closePath();
      const lg = ctx.createLinearGradient(0, ys - amp, 0, yb);
      lg.addColorStop(0, tint(accent, 0.3));
      lg.addColorStop(0.5, accent);
      lg.addColorStop(1, shade(accent, 0.4));
      ctx.fillStyle = lg;
      ctx.fill();
      // bright meniscus
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        if (i) ctx.lineTo(x, surf(x) + w * 0.006);
        else ctx.moveTo(x, surf(x) + w * 0.006);
      }
      ctx.lineWidth = Math.max(0.8, w * 0.016);
      ctx.strokeStyle = alpha(tint(accent, 0.7), 0.8);
      ctx.stroke();
      // tube highlights: glossy sheen on the lit side of the glass
      ctx.filter = `blur(${(lw * 0.12).toFixed(2)}px)`;
      ctx.lineCap = 'round';
      ctx.lineWidth = lw * 0.2;
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(cx, cy, R + lw * 0.18, Math.PI * 1.05, Math.PI * 1.45);
      ctx.stroke();
      ctx.lineWidth = lw * 0.12;
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(cx, cy, R - lw * 0.22, Math.PI * 0.05, Math.PI * 0.4);
      ctx.stroke();
      ctx.restore();
      // crisp glass rims
      const rg = ctx.createLinearGradient(cx - ro, cy - ro, cx + ro, cy + ro);
      rg.addColorStop(0, alpha(color, 0.45));
      rg.addColorStop(0.5, alpha(color, 0.12));
      rg.addColorStop(1, alpha(color, 0.25));
      ctx.strokeStyle = rg;
      ctx.lineWidth = Math.max(0.6, w * 0.012);
      ctx.beginPath();
      ctx.arc(cx, cy, ro - ctx.lineWidth / 2, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, ri + ctx.lineWidth / 2, 0, TAU);
      ctx.stroke();
    },
  },
  'LiquidDonut',
);

export const liquidDonutMeta: LoaderMeta = {
  id: 'ring-liquid-donut',
  name: 'Liquid Donut',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glass donut fills with sloshing liquid like a progress ring, glows when full, then drains.',
  tags: ['progress', 'ring', 'liquid', 'glass', 'fill'],
  component: LiquidDonut,
};
