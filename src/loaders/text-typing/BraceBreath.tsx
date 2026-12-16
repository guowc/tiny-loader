import { createCanvasLoader, alpha, mix, fract, clamp, lerp, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { backOut, glow } from './_utils';
import { shade, slab, tint } from './_material';

const P = 2.6;

/** Draw "{" (dir=1) or "}" (dir=-1) with its spine at x. */
function brace(ctx: CanvasRenderingContext2D, x: number, cy: number, H: number, a: number, dir: number) {
  const top = cy - H / 2, bot = cy + H / 2;
  ctx.beginPath();
  ctx.moveTo(x + dir * a, top);
  ctx.quadraticCurveTo(x, top, x, top + a);
  ctx.lineTo(x, cy - a * 0.75);
  ctx.quadraticCurveTo(x, cy, x - dir * a * 0.8, cy);
  ctx.quadraticCurveTo(x, cy, x, cy + a * 0.75);
  ctx.lineTo(x, bot - a);
  ctx.quadraticCurveTo(x, bot, x + dir * a, bot);
  ctx.stroke();
}

/** A pair of curly braces breathes open; the code inside stretches from a dot into a line, then is squeezed back. */
export const BraceBreath = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const cx = w / 2, cy = h / 2;
      const p = fract(t / P);
      const open = backOut(clamp(p / 0.36), 1.4) * (1 - easeInOutCubic(smoothstep(0.62, 0.92, p)));
      const half = lerp(13, 33, open) * u;
      const H = lerp(40, 46, open) * u;
      // tilt: braces lean slightly outward while breathing in
      glow(ctx, cx, cy, half * 1.4, accent, 0.12 + 0.12 * open);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const both = (ox = 0, oy = 0) => {
        brace(ctx, cx - half + ox, cy + oy, H, 7 * u, 1);
        brace(ctx, cx + half + ox, cy + oy, H, 7 * u, -1);
      };
      // tube: drop shadow + diagonal body gradient + offset specular line toward the light
      const dpr = ctx.getTransform().a;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 5 * u * dpr;
      ctx.shadowOffsetY = 2.6 * u * dpr;
      ctx.lineWidth = 5.6 * u;
      const bg = ctx.createLinearGradient(cx - half, cy - H / 2, cx + half * 0.6, cy + H / 2);
      bg.addColorStop(0, tint(color, 0.4));
      bg.addColorStop(0.5, color);
      bg.addColorStop(1, shade(color, 0.4));
      ctx.strokeStyle = bg;
      both();
      ctx.restore();
      ctx.lineWidth = 1.5 * u;
      ctx.strokeStyle = alpha('#ffffff', 0.5);
      both(-1.1 * u, -0.9 * u);
      // inner code line: a dot that stretches into a line
      const r = 3.4 * u;
      const grow = easeInOutCubic(smoothstep(0.1, 0.5, p)) * (1 - easeInOutCubic(smoothstep(0.6, 0.86, p)));
      const span = Math.max(0, 2 * half - 22 * u);
      const len = 2 * r + grow * Math.max(0, span - 2 * r);
      const x0 = cx - len / 2;
      const hot = 1 - grow * 0.65;
      const pulse = 0.5 + 0.5 * Math.cos(p * Math.PI * 2);
      glow(ctx, cx, cy, 9 * u + len * 0.4, accent, 0.25 + 0.25 * pulse * hot);
      slab(ctx, x0, cy - r, len, 2 * r, r, mix(color, accent, 0.25 + 0.75 * hot), { spec: 0.45, light: 0.35, dark: 0.3 });
    },
  },
  'BraceBreath',
);

export const braceBreathMeta: LoaderMeta = {
  id: 'brace-breath',
  name: 'Brace Breath',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Curly braces breathe open while the code inside stretches from a dot into a line.',
  tags: ['code', 'braces', 'breathing', 'json', 'spring'],
  component: BraceBreath,
};
