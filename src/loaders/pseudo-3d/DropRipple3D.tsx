import { createCanvasLoader, alpha, mix, clamp, fract, smoothstep, TAU, type LoaderMeta } from '../../lib';
import { ball, DARK, glow } from './_solid';

const PERIOD = 1.8;
const TILT = 0.3; // ellipse squash of the water plane

/** A drop falls into a perspective pool; rings spread across the surface and a droplet springs back up. */
export const DropRipple3D = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const f = fract(t / PERIOD);
      const cx = w / 2, sy = w * 0.66, maxR = w * 0.42;
      const ti = 0.32; // impact moment
      // water surface disc
      glow(ctx, cx, sy, maxR * 1.05, accent, 0.16, 1, TILT);
      // rings from this impact and the tail of the previous one
      for (const age of [f - ti, f - ti + 1]) {
        if (age < 0) continue;
        for (let r = 0; r < 3; r++) {
          const a = age - r * 0.12;
          if (a < 0) continue;
          const p = smoothstep(0, 1, clamp(a / 0.95));
          const rr = maxR * (0.08 + 0.92 * Math.sqrt(p));
          const al = (1 - p) * (r === 0 ? 1 : 0.6);
          if (al <= 0.01) continue;
          ctx.lineWidth = w * (0.03 - 0.012 * p);
          ctx.strokeStyle = alpha(r === 0 ? accent : color, al * 0.9);
          ctx.beginPath();
          ctx.ellipse(cx, sy, rr, rr * TILT, 0, 0, TAU);
          ctx.stroke();
        }
      }
      const dropR = w * 0.085;
      if (f < ti) {
        // falling drop: accelerating, slightly stretched teardrop
        const u = f / ti;
        const y = w * 0.08 + (sy - w * 0.08 - dropR * 0.6) * u * u;
        const st = 1 + 0.35 * u;
        glow(ctx, cx, y, dropR * 2.6, accent, 0.35);
        ctx.save();
        ctx.translate(cx, y);
        ctx.scale(1 / Math.sqrt(st), st);
        ctx.beginPath();
        ctx.moveTo(0, -dropR * 1.9);
        ctx.bezierCurveTo(dropR * 0.5, -dropR * 1.1, dropR, -dropR * 0.4, dropR, 0);
        ctx.arc(0, 0, dropR, 0, Math.PI);
        ctx.bezierCurveTo(-dropR, -dropR * 0.4, -dropR * 0.5, -dropR * 1.1, 0, -dropR * 1.9);
        const g = ctx.createRadialGradient(-dropR * 0.35, -dropR * 0.2, dropR * 0.05, 0, 0, dropR * 1.6);
        g.addColorStop(0, mix(color, '#ffffff', 0.5));
        g.addColorStop(0.5, color);
        g.addColorStop(1, mix(DARK, color, 0.35));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.restore();
      } else {
        // signature: a rebound droplet springs up from the centre and falls back
        const u = (f - ti) / (1 - ti);
        const b = clamp((u - 0.04) / 0.5);
        if (b > 0 && b < 1) {
          const hgt = 4 * b * (1 - b);
          const r = dropR * 0.62 * (1 - 0.3 * b);
          const y = sy - hgt * w * 0.3 - r * 0.5;
          glow(ctx, cx, y, r * 3, accent, 0.4 * (1 - b));
          ball(ctx, cx, y, r, color);
        }
        // little crown dip at the impact point
        const dip = Math.exp(-u * 9);
        if (dip > 0.02) {
          ctx.fillStyle = alpha(accent, 0.6 * dip);
          ctx.beginPath();
          ctx.ellipse(cx, sy, dropR * 1.4 * (1 + u * 3), dropR * 1.4 * TILT * (1 + u * 3), 0, 0, TAU);
          ctx.fill();
        }
      }
    },
  },
  'DropRipple3D',
);

export const dropRipple3dMeta: LoaderMeta = {
  id: 'drop-ripple-3d',
  name: 'Drop Ripple',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A drop falls into a perspective pool, sending out rings as a droplet springs back.',
  tags: ['drop', 'ripple', 'water', 'perspective'],
  component: DropRipple3D,
};
