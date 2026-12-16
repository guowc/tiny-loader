import { createCanvasLoader, alpha, TAU, type LoaderMeta } from '../../lib';
import { contactShadow, glow, shade, sphere, tint } from './_material';

const P = 2.4;

/** A glass lens disc rolls back and forth on its shadow, the bead captured inside turning with it. */
export const GlassRoll = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const sc = w / 100, r = 27 * sc, floor = 84 * sc, A = 15 * sc;
      const ph = (TAU * t) / P;
      const x = 50 * sc + A * Math.sin(ph);
      const ang = (A * Math.sin(ph)) / r; // rolling without slipping
      const v = Math.abs(Math.cos(ph));
      const cy = floor - r;
      contactShadow(ctx, x, floor + 2 * sc, r * 0.95, 4 * sc, 0.42);
      glow(ctx, x, cy, r * 1.7, accent, 0.18 + 0.12 * v);
      // glass body: faint tinted fill, darker toward the far edge
      const body = ctx.createRadialGradient(x - r * 0.3, cy - r * 0.35, r * 0.1, x, cy, r);
      body.addColorStop(0, alpha(tint(accent, 0.6), 0.34));
      body.addColorStop(0.7, alpha(accent, 0.26));
      body.addColorStop(1, alpha(shade(accent, 0.15), 0.55));
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(x, cy, r, 0, TAU);
      ctx.fill();
      // thick lens bevel: solid soft band inside the edge
      const bev = ctx.createRadialGradient(x, cy, r * 0.62, x, cy, r);
      bev.addColorStop(0, alpha(accent, 0));
      bev.addColorStop(0.75, alpha(tint(accent, 0.3), 0.28));
      bev.addColorStop(1, alpha(tint(accent, 0.5), 0.5));
      ctx.fillStyle = bev;
      ctx.beginPath();
      ctx.arc(x, cy, r, 0, TAU);
      ctx.fill();
      // captured bead orbiting with the roll
      const ba = ang - Math.PI / 2 + 0.6;
      const bx = x + Math.cos(ba) * r * 0.42, by = cy + Math.sin(ba) * r * 0.42;
      glow(ctx, bx, by, r * 0.6, accent, 0.5);
      sphere(ctx, bx, by, r * 0.28, tint(accent, 0.15), 0.75);
      // caustic: bright crescent on the far (bottom-right) inner edge
      ctx.save();
      ctx.filter = `blur(${(1.2 * sc).toFixed(2)}px)`;
      ctx.lineCap = 'round';
      ctx.strokeStyle = alpha(tint(accent, 0.7), 0.7);
      ctx.lineWidth = 2.6 * sc;
      ctx.beginPath();
      ctx.arc(x, cy, r * 0.8, 0.1 * Math.PI, 0.45 * Math.PI);
      ctx.stroke();
      ctx.restore();
      // specular glare (world fixed) and crisp rim
      ctx.save();
      ctx.translate(x - r * 0.34, cy - r * 0.42);
      ctx.rotate(-0.65);
      ctx.scale(1, 0.5);
      const sp = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.55);
      sp.addColorStop(0, 'rgba(255,255,255,0.7)');
      sp.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sp;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, TAU);
      ctx.fill();
      ctx.restore();
      const rg = ctx.createLinearGradient(x - r, cy - r, x + r, cy + r);
      rg.addColorStop(0, alpha(tint(color, 0.3), 0.85));
      rg.addColorStop(0.5, alpha(color, 0.25));
      rg.addColorStop(1, alpha(color, 0.5));
      ctx.strokeStyle = rg;
      ctx.lineWidth = 1.6 * sc;
      ctx.beginPath();
      ctx.arc(x, cy, r - 0.8 * sc, 0, TAU);
      ctx.stroke();
    },
  },
  'GlassRoll',
);

export const glassRollMeta: LoaderMeta = {
  id: 'geo-glass-roll',
  name: 'Glass Roll',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glass lens disc rolls back and forth on its shadow, the bead captured inside turning with it.',
  tags: ['glass', 'disc', 'roll', 'lens'],
  component: GlassRoll,
};
