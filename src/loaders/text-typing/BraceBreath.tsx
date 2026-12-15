import { createCanvasLoader, alpha, mix, fract, clamp, lerp, smoothstep, easeInOutCubic, type LoaderMeta } from '../../lib';
import { backOut, glow, pillPath } from './_utils';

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
      ctx.lineWidth = 5 * u;
      ctx.strokeStyle = alpha(color, 0.92);
      brace(ctx, cx - half, cy, H, 7 * u, 1);
      brace(ctx, cx + half, cy, H, 7 * u, -1);
      // inner code line: a dot that stretches into a line
      const r = 3.4 * u;
      const grow = easeInOutCubic(smoothstep(0.1, 0.5, p)) * (1 - easeInOutCubic(smoothstep(0.6, 0.86, p)));
      const span = Math.max(0, 2 * half - 22 * u);
      const len = 2 * r + grow * Math.max(0, span - 2 * r);
      const x0 = cx - len / 2;
      const hot = 1 - grow * 0.65;
      ctx.fillStyle = mix(color, accent, 0.25 + 0.75 * hot);
      pillPath(ctx, x0, cy - r, len, 2 * r);
      ctx.fill();
      const pulse = 0.5 + 0.5 * Math.cos(p * Math.PI * 2);
      glow(ctx, cx, cy, 9 * u + len * 0.4, accent, 0.25 + 0.25 * pulse * hot);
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
