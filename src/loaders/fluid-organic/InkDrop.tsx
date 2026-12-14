import { createCanvasLoader, alpha, mix, clamp, easeOutCubic, noise2, TAU, type LoaderMeta } from '../../lib';

const PERIOD = 2.4;
const FALL = 0.32; // fraction of the cycle spent falling
const SQ = 0.4; // vertical squash of the surface ellipse

/** An ink drop falls, kisses the surface and blooms into soft diffusing rings. */
export const InkDrop = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, sy = h * 0.64;
      const Rmax = w * 0.46;
      const cyc = Math.floor(t / PERIOD);
      // ripples from the current and previous drop overlap, so the loop never resets
      for (let back = 1; back >= 0; back--) {
        const k = cyc - back;
        const age = (t - k * PERIOD) / PERIOD - FALL; // cycles since impact
        if (age < 0) continue;
        // ink cloud
        const cloudR = Rmax * (0.15 + 0.7 * easeOutCubic(clamp(age / 1.3)));
        const ca = 0.45 * (1 - clamp(age / 1.4)) * clamp(age * 12);
        if (ca > 0.003) {
          ctx.save();
          ctx.translate(cx, sy);
          ctx.scale(1, SQ);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, cloudR);
          g.addColorStop(0, alpha(accent, ca));
          g.addColorStop(0.6, alpha(accent, ca * 0.45));
          g.addColorStop(1, alpha(accent, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, cloudR, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
        for (let r = 0; r < 3; r++) {
          const a = age - r * 0.13;
          if (a <= 0 || a > 1.35) continue;
          const e = easeOutCubic(clamp(a / 1.35));
          const R = Rmax * (0.05 + 0.95 * e);
          const fade = Math.pow(1 - e, 0.7) * clamp(a * 10);
          ctx.strokeStyle = mix(accent, color, 0.2 + 0.6 * e, Math.min(1, fade * 1.4) * (1 - r * 0.25));
          ctx.lineWidth = Math.max(0.6, w * (0.036 - 0.024 * e) * (1 - r * 0.22));
          ctx.beginPath();
          for (let i = 0; i <= 48; i++) {
            const th = (i / 48) * TAU;
            const n = 1 + 0.06 * e * noise2(Math.cos(th) * 1.6 + k * 3.1 + r, Math.sin(th) * 1.6 + a * 0.8);
            const x = cx + Math.cos(th) * R * n, y = sy + Math.sin(th) * R * n * SQ;
            if (i) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
          ctx.stroke();
        }
      }
      // falling drop
      const p = (t % PERIOD) / PERIOD;
      if (p < FALL) {
        const u = p / FALL;
        const y = h * 0.08 + (sy - h * 0.08) * u * u;
        const r = w * 0.05;
        const stretch = 1 + 0.9 * u * u;
        const a = clamp(u * 5) * 0.95;
        ctx.save();
        ctx.translate(cx, y);
        ctx.scale(1 / Math.sqrt(stretch), stretch);
        const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r * 1.2);
        g.addColorStop(0, alpha(color, a));
        g.addColorStop(1, alpha(accent, a));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else {
        // a tiny rebound droplet just after impact
        const u = (p - FALL) / 0.22;
        if (u < 1) {
          const y = sy - Math.sin(Math.PI * u) * h * 0.13;
          ctx.fillStyle = alpha(color, 0.9 * (1 - u * 0.6));
          ctx.beginPath();
          ctx.arc(cx, y, w * 0.022 * (1 - 0.4 * u), 0, TAU);
          ctx.fill();
        }
      }
    },
  },
  'InkDrop',
);

export const inkDropMeta: LoaderMeta = {
  id: 'ink-drop',
  name: 'Ink Drop',
  category: 'fluid-organic',
  renderer: 'canvas',
  dimension: '2d',
  description: 'An ink drop falls, kisses the surface and blooms into diffusing rings.',
  tags: ['ink', 'drop', 'ripple', 'water', 'rings'],
  component: InkDrop,
};
