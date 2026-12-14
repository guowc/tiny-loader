import { createCanvasLoader, alpha, mix, noise2, TAU, type LoaderMeta } from '../../lib';

const STEPS = 72;

/** A voice-assistant style orb: layered gradient blobs breathing with a soft noisy edge. */
export const BreathingOrb = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2;
      const breath = 0.5 - 0.5 * Math.cos((t * TAU) / 3.4);
      const R = w * (0.27 + 0.025 * breath);
      // outer halo
      let g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.75);
      g.addColorStop(0, alpha(accent, 0.22 + 0.12 * breath));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      const blob = (seed: number, amp: number, rs: number, rot: number) => {
        ctx.beginPath();
        for (let i = 0; i <= STEPS; i++) {
          const a = (i / STEPS) * TAU;
          const n = noise2(Math.cos(a) * 1.3 + seed + Math.cos(t * 0.7 + seed) * 0.6, Math.sin(a) * 1.3 + Math.sin(t * 0.55 + seed) * 0.6);
          const r = R * rs * (1 + amp * n);
          const x = cx + Math.cos(a + rot) * r, y = cy + Math.sin(a + rot) * r;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.closePath();
      };
      ctx.globalCompositeOperation = 'lighter';
      const layers = [
        { seed: 0, amp: 0.09, rs: 1.0, c: accent, a: 0.38 },
        { seed: 3.1, amp: 0.12, rs: 0.94, c: mix(accent, color, 0.35), a: 0.2 },
        { seed: 7.7, amp: 0.1, rs: 0.86, c: color, a: 0.12 },
      ];
      layers.forEach((L, k) => {
        const ang = t * (0.5 + k * 0.17) * (k % 2 ? -1 : 1) + k * 2;
        const ox = cx + Math.cos(ang) * R * 0.45, oy = cy + Math.sin(ang) * R * 0.45;
        const gg = ctx.createRadialGradient(ox, oy, 0, cx, cy, R * 1.15);
        gg.addColorStop(0, alpha(L.c, L.a * 1.5));
        gg.addColorStop(0.55, alpha(L.c, L.a * 0.6));
        gg.addColorStop(1, alpha(L.c, L.a * 0.12));
        ctx.fillStyle = gg;
        blob(L.seed, L.amp * (0.7 + 0.6 * breath), L.rs, ang * 0.2);
        ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
      // specular sheen
      const hx = cx - R * 0.35, hy = cy - R * 0.42;
      g = ctx.createRadialGradient(hx, hy, 0, hx, hy, R * 0.7);
      g.addColorStop(0, 'rgba(255,255,255,0.22)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, R * 0.7, 0, TAU);
      ctx.fill();
      // rim
      ctx.lineWidth = Math.max(0.6, w / 160);
      ctx.strokeStyle = alpha(color, 0.18 + 0.1 * breath);
      blob(0, 0.09 * (0.7 + 0.6 * breath), 1.0, t * 0.1);
      ctx.stroke();
    },
  },
  'BreathingOrb',
);

export const breathingOrbMeta: LoaderMeta = {
  id: 'breathing-orb',
  name: 'Breathing Orb',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A voice-assistant orb of layered gradient blobs breathing with a soft noisy edge.',
  tags: ['orb', 'voice', 'gradient', 'blob', 'breathing'],
  component: BreathingOrb,
};
