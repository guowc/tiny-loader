import { createCanvasLoader, alpha, mix, fract, smoothstep, TAU, type LoaderMeta } from '../../lib';

const COUNT = 10;
const NEAR = 0.55, FAR = 7;

/** Square frames stream toward the viewer through a twisting perspective tunnel. */
export const SquareTunnel = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2;
      const base = w * 0.13;
      // a slow wobble of the vanishing point gives depth without breaking the loop
      const vx = Math.sin(t * 0.9) * w * 0.025, vy = Math.cos(t * 0.7) * w * 0.02;

      const glow = ctx.createRadialGradient(cx + vx, cy + vy, 0, cx + vx, cy + vy, w * 0.22);
      glow.addColorStop(0, alpha(accent, 0.35));
      glow.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx + vx, cy + vy, w * 0.22, 0, TAU);
      ctx.fill();

      ctx.lineJoin = 'round';
      // far → near
      const items: { z: number; k: number }[] = [];
      for (let k = 0; k < COUNT; k++) {
        const u = fract(k / COUNT + t * 0.16); // 0 far .. 1 near
        items.push({ z: FAR * Math.pow(NEAR / FAR, u), k });
      }
      items.sort((a, b) => b.z - a.z);
      for (const { z } of items) {
        const s = 1 / z;
        const half = base * s * 1.8;
        const near = 1 - (z - NEAR) / (FAR - NEAR);
        const a = smoothstep(FAR, FAR * 0.55, z) * smoothstep(NEAR, NEAR * 2.6, z);
        if (a < 0.005) continue;
        const rot = t * 0.5 + z * 0.42;
        // vanishing point offset fades as frames approach
        const ox = cx + vx * (1 - near), oy = cy + vy * (1 - near);
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(rot);
        ctx.lineWidth = Math.max(0.6, w * 0.012 * s * 1.3);
        ctx.strokeStyle = mix(accent, color, Math.min(1, near * 1.3), a * (0.35 + 0.65 * near));
        ctx.beginPath();
        ctx.roundRect(-half, -half, half * 2, half * 2, half * 0.12);
        ctx.stroke();
        ctx.restore();
      }
    },
  },
  'SquareTunnel',
);

export const squareTunnelMeta: LoaderMeta = {
  id: 'geo-square-tunnel',
  name: 'Square Tunnel',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Square frames stream toward you through a twisting perspective tunnel.',
  tags: ['tunnel', 'squares', 'depth', 'perspective', 'twist'],
  component: SquareTunnel,
};
