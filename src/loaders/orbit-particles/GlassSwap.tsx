import { createCanvasLoader, alpha, mix, clamp, fract, TAU, type LoaderMeta } from '../../lib';
import { glow, shadow, sphere } from './_utils';

const P = 1.6; // one swap
const MOVE = 0.62; // share of the beat spent travelling
const FLAT = 0.32;

const spring = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-5.5 * x) * Math.cos(8.5 * x) * (1 - x));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** Two glass spheres hop and swap places around each other, landing with a squash and a settle. */
export const GlassSwap = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, floor = h * 0.7, D = w * 0.22;
      const k = Math.floor(t / P);
      const f = fract(t / P);
      const m = clamp(f / MOVE);
      // eased half turn with a soft overshoot as they land
      const turn = Math.PI * (k + 0.75 * ease(clamp(m / 0.8)) + 0.25 * spring(clamp((m - 0.55) / 0.45)));
      const lift = Math.sin(Math.PI * clamp(m / 0.85)) * h * 0.16;
      // squash on landing
      const land = clamp((f - MOVE * 0.85) / 0.3);
      const squash = land > 0 && land < 1 ? Math.sin(Math.PI * land) * Math.exp(-2 * land) : 0;

      const balls = [0, 1].map((i) => {
        const a = turn + i * Math.PI;
        const x = cx - Math.cos(a) * D;
        const z = Math.sin(a); // +1 toward viewer
        const s = 1 + 0.16 * z;
        const r = w * 0.125 * s;
        const gy = floor + z * D * FLAT; // ground contact point
        return { i, x, z, s, r, gy, y: gy - r - lift * (0.8 + 0.2 * z) };
      });
      // soft lit floor so the contact shadows read on dark backgrounds
      const fg = ctx.createRadialGradient(cx, floor, 0, cx, floor, w * 0.42);
      fg.addColorStop(0, alpha(color, 0.12));
      fg.addColorStop(1, alpha(color, 0));
      ctx.save();
      ctx.translate(cx, floor);
      ctx.scale(1, 0.26);
      ctx.translate(-cx, -floor);
      ctx.fillStyle = fg;
      ctx.fillRect(cx - w * 0.42, floor - w * 0.42, w * 0.84, w * 0.84);
      ctx.restore();
      for (const b of balls) {
        const hgt = (b.gy - b.r - b.y) / (h * 0.16);
        shadow(ctx, b.x, b.gy, b.r * (1.15 - 0.35 * hgt), b.r * 0.32 * (1.1 - 0.4 * hgt), 0.55 - 0.25 * hgt);
      }
      balls.sort((a, b) => a.z - b.z);
      for (const b of balls) {
        const col = b.i === 0 ? accent : mix(color, accent, 0.15);
        if (b.i === 0) glow(ctx, b.x, b.y, b.r * 2.6, accent, 0.32 + 0.25 * (lift / (h * 0.16)));
        ctx.save();
        ctx.translate(b.x, b.y + b.r * 0.22 * squash);
        ctx.scale(1 + 0.16 * squash, 1 - 0.16 * squash);
        sphere(ctx, 0, 0, b.r, col, { spec: 0.75, rim: 0.5, a: 0.92 });
        // glass caustic: light focused through the sphere onto its lower inside
        const cg = ctx.createRadialGradient(b.r * 0.2, b.r * 0.5, 0, b.r * 0.2, b.r * 0.5, b.r * 0.45);
        cg.addColorStop(0, mix(col, '#ffffff', 0.7, 0.55));
        cg.addColorStop(1, mix(col, '#ffffff', 0.7, 0));
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(b.r * 0.2, b.r * 0.5, b.r * 0.45, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    },
  },
  'GlassSwap',
);

export const glassSwapMeta: LoaderMeta = {
  id: 'orbit-glass-swap',
  name: 'Glass Swap',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Two glass spheres hop and swap places around each other, landing with a squash and a settle.',
  tags: ['glass', 'spheres', 'swap', 'bounce', '3d'],
  component: GlassSwap,
};
