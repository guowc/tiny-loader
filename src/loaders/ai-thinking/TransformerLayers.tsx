import { createCanvasLoader, alpha, mix, project, rotX, rotY, fract, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { bump } from './_utils';

const LAYERS = 5;
const SQ: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

/** Isometric transformer layers stacked in 3D; a signal climbs the stack, lifting and lighting each layer. */
export const TransformerLayers = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.42;
      const yaw = Math.PI / 4 + t * 0.35;
      const sweep = fract(t / 2.2) * (LAYERS + 2.4) - 1.2;
      const half = 0.5;
      const tf = (v: Vec3) => project(rotX(rotY(v, yaw), -0.5), cx, cy, R, 4);
      ctx.lineJoin = 'round';
      for (let i = 0; i < LAYERS; i++) {
        const a = bump(sweep - i, 1.3);
        const y = 0.66 - (i / (LAYERS - 1)) * 1.32 - a * 0.08;
        const sz = half * (1 + a * 0.06);
        const c = SQ.map(([x, z]) => tf([x * sz, y, z * sz]));
        ctx.beginPath();
        c.forEach(([x, yy], k) => (k ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy)));
        ctx.closePath();
        ctx.fillStyle = mix(color, accent, a, 0.05 + 0.3 * a);
        ctx.fill();
        ctx.lineWidth = Math.max(0.6, w / 150);
        ctx.strokeStyle = a > 0.02 ? mix(color, accent, a, 0.3 + 0.6 * a) : alpha(color, 0.3);
        ctx.stroke();
        // neurons on the plate
        for (let gx = -1; gx <= 1; gx++)
          for (let gz = -1; gz <= 1; gz++) {
            const [x, yy, s] = tf([gx * sz * 0.5, y, gz * sz * 0.5]);
            const flick = 0.5 + 0.5 * Math.sin(t * 5 + gx * 2.1 + gz * 3.7 + i);
            ctx.fillStyle = a > 0.02 ? mix(color, accent, 0.6, 0.25 + 0.75 * a * flick) : alpha(color, 0.22);
            ctx.beginPath();
            ctx.arc(x, yy, w * 0.011 * s * (1 + a * 0.4), 0, TAU);
            ctx.fill();
          }
      }
      // signal glow travelling up the core axis
      const sy = 0.66 - (Math.min(LAYERS - 1, Math.max(0, sweep)) / (LAYERS - 1)) * 1.32;
      const [gx, gy] = tf([0, sy, 0]);
      const vis = Math.min(1, Math.max(0, Math.min(sweep + 1.2, LAYERS + 0.2 - sweep)));
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, w * 0.2);
      g.addColorStop(0, alpha(accent, 0.35 * vis));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, w * 0.2, 0, TAU);
      ctx.fill();
    },
  },
  'TransformerLayers',
);

export const transformerLayersMeta: LoaderMeta = {
  id: 'transformer-layers',
  name: 'Transformer Layers',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A rotating 3D stack of model layers lit bottom-up by a climbing signal.',
  tags: ['transformer', 'layers', 'stack', 'isometric', '3d'],
  component: TransformerLayers,
};
