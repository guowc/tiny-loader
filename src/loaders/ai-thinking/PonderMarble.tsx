import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { glow } from './_utils';
import { shade, sphere, tint } from './_material';

const CX = 50, CY = 20, R = 40, GT = 17, MR = 9.6;
const SPAN = (62 * Math.PI) / 180;
const SWING = 1.5;

/** A glass marble rolls back and forth in a curved channel, pondering — its inner ribbon turning as it rolls. */
export const PonderMarble = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const u = w / 100;
      const cx = CX * u, cy = CY * u, Rr = R * u;
      const A = 0.86 * (0.8 + 0.2 * Math.cos((t * TAU) / (2 * SWING)));
      const s = Math.sin((t * TAU) / SWING);
      const th = Math.PI / 2 + A * s;
      const speed = Math.abs(Math.cos((t * TAU) / SWING)); // 1 at the bottom, 0 at the turn
      const a0 = Math.PI / 2 - SPAN, a1 = Math.PI / 2 + SPAN;

      // channel: solid band with inner shading (dark upper lip, faint lower lip)
      ctx.lineCap = 'round';
      ctx.lineWidth = GT * u;
      ctx.strokeStyle = alpha(color, 0.12);
      ctx.beginPath();
      ctx.arc(cx, cy, Rr, a0, a1);
      ctx.stroke();
      const sh = ctx.createRadialGradient(cx, cy, Rr - (GT / 2) * u, cx, cy, Rr + (GT / 2) * u);
      sh.addColorStop(0, 'rgba(0,0,0,0.34)');
      sh.addColorStop(0.42, 'rgba(0,0,0,0)');
      sh.addColorStop(0.82, 'rgba(255,255,255,0)');
      sh.addColorStop(1, alpha(color, 0.12));
      ctx.strokeStyle = sh;
      ctx.beginPath();
      ctx.arc(cx, cy, Rr, a0, a1);
      ctx.stroke();

      const mx = cx + Math.cos(th) * Rr, my = cy + Math.sin(th) * Rr;
      const nx = Math.cos(th), ny = Math.sin(th);
      // contact shadow on the channel floor, under the marble
      const shx = mx + nx * MR * 0.55 * u, shy = my + ny * MR * 0.55 * u;
      ctx.save();
      ctx.translate(shx, shy);
      ctx.rotate(th - Math.PI / 2);
      const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, MR * u);
      cg.addColorStop(0, 'rgba(0,0,0,0.45)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.scale(1, 0.45);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, MR * u, 0, TAU);
      ctx.fill();
      ctx.restore();

      // glow on the moving marble, brighter at speed
      glow(ctx, mx, my, MR * u * 2.6, accent, 0.25 + 0.3 * speed);

      // marble body
      const r = MR * u;
      sphere(ctx, mx, my, r, accent, { spec: 0, light: 0.4, dark: 0.55 });
      // inner ribbon rotating with rolling (rolls without slipping)
      const roll = (-(R * (th - Math.PI / 2)) / MR) * 1;
      ctx.save();
      ctx.beginPath();
      ctx.arc(mx, my, r * 0.97, 0, TAU);
      ctx.clip();
      ctx.translate(mx, my);
      ctx.rotate(roll);
      ctx.lineCap = 'round';
      ctx.lineWidth = r * 0.42;
      ctx.strokeStyle = mix(tint(accent, 0.55), color, 0.25, 0.7);
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, r * 0.15);
      ctx.bezierCurveTo(-r * 0.4, -r * 0.7, r * 0.4, r * 0.7, r * 1.1, -r * 0.15);
      ctx.stroke();
      ctx.restore();
      // glass: darker bottom edge + fixed specular + rim light (light source does not roll)
      const edge = ctx.createRadialGradient(mx - r * 0.2, my - r * 0.25, r * 0.55, mx, my, r);
      edge.addColorStop(0, 'rgba(0,0,0,0)');
      edge.addColorStop(1, shade(accent, 0.6, 0.55));
      ctx.fillStyle = edge;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, TAU);
      ctx.fill();
      const sx = mx - r * 0.36, sy = my - r * 0.42;
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 0.42);
      sg.addColorStop(0, 'rgba(255,255,255,0.8)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r * 0.42, r * 0.3, -0.6, 0, TAU);
      ctx.fill();
      ctx.lineWidth = Math.max(0.6, r * 0.09);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(mx, my, r * 0.9, Math.PI * 1.05, Math.PI * 1.6);
      ctx.stroke();
      // reflected bounce light on the bottom edge
      ctx.strokeStyle = alpha(tint(accent, 0.5), 0.45);
      ctx.lineWidth = Math.max(0.5, r * 0.07);
      ctx.beginPath();
      ctx.arc(mx, my, r * 0.88, Math.PI * 0.2, Math.PI * 0.75);
      ctx.stroke();
    },
  },
  'PonderMarble',
);

export const ponderMarbleMeta: LoaderMeta = {
  id: 'ai-ponder-marble',
  name: 'Ponder Marble',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glass marble rolls to and fro in a curved channel, its inner ribbon turning as it rolls.',
  tags: ['marble', 'pendulum', 'glass', 'pondering', 'tactile'],
  component: PonderMarble,
};
