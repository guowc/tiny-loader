import { fract, createCanvasLoader, alpha, mix, smoothstep, TAU, type LoaderMeta } from '../../lib';

const N = 14;

/** Segmented rings stream toward the viewer through a gently curving, twisting tunnel. */
export const WarpTunnel = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const c = w / 2;
      const speed = 0.42;
      // depth-ordered: far rings first
      const rings: number[] = [];
      for (let i = 0; i < N; i++) rings.push(fract(i / N + t * speed));
      rings.sort((a, b) => a - b);
      // glow at the vanishing point
      const vx = c + Math.sin(t * 0.9) * w * 0.05, vy = c + Math.cos(t * 0.7) * w * 0.04;
      const g = ctx.createRadialGradient(vx, vy, 0, vx, vy, w * 0.22);
      g.addColorStop(0, alpha(accent, 0.35));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, w);
      ctx.lineCap = 'round';
      for (const f of rings) {
        // f: 0 = far, 1 = at the viewer. z goes 10 → 0.6
        const z = 10 * Math.pow(0.06, f);
        const sc = 1 / z;
        const r = w * 0.36 * sc * 1.25;
        if (r > w * 0.47) continue;
        // centre drifts along a curve, lagging with depth → tunnel bends
        const lag = t - z * 0.12;
        const ox = Math.sin(lag * 0.9) * w * 0.05 * (1 - sc * 0.6), oy = Math.cos(lag * 0.7) * w * 0.04 * (1 - sc * 0.6);
        const fade = smoothstep(0, 0.25, f) * (1 - smoothstep(w * 0.3, w * 0.47, r));
        // the ring index decides colour & twist
        const id = Math.round((f - t * speed) * N);
        const accentRing = ((id % 4) + 4) % 4 === 0;
        ctx.strokeStyle = accentRing ? mix(accent, color, 0.15, fade * 0.95) : alpha(color, fade * 0.75);
        ctx.lineWidth = Math.max(0.6, w * 0.012 * Math.sqrt(sc) * 1.4);
        const rot = id * 0.45 + t * 0.6;
        for (let k = 0; k < 3; k++) {
          const a0 = rot + (k * TAU) / 3;
          ctx.beginPath();
          ctx.arc(c + ox, c + oy, r, a0, a0 + TAU / 3 - 0.55);
          ctx.stroke();
        }
      }
    },
  },
  'WarpTunnel',
);

export const warpTunnelMeta: LoaderMeta = {
  id: 'warp-tunnel',
  name: 'Warp Tunnel',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Segmented rings fly toward you through a softly bending tunnel.',
  tags: ['tunnel', 'rings', 'warp', 'depth'],
  component: WarpTunnel,
};
