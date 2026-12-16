import { createCanvasLoader, clamp, easeInOutCubic, fract, mix, type LoaderMeta, type Vec3 } from '../../lib';
import { box, drawFaces, glow, proj, reflect, shadow, spring, type Face } from './_solid';
import { rotXYZ } from './_utils';

const PERIOD = 3;

/** Three thick plates spring apart, twist a quarter turn in cascade, and settle back into a stack. */
export const LayerStack = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = Math.floor(t / PERIOD), f = fract(t / PERIOD);
      const cx = w / 2, cy = w * 0.47, R = w * 0.24;
      // spread: spring open, hold, ease closed
      const spread = f < 0.55 ? spring(clamp(f / 0.35), 5, 2.4) : 1 - easeInOutCubic(clamp((f - 0.6) / 0.32));
      const faces: Face[] = [];
      let topC: readonly number[] = [cx, cy, 1];
      for (let i = 0; i < 3; i++) {
        // cascade twist: top plate first
        const u = clamp((f - 0.16 - (2 - i) * 0.09) / 0.4);
        const tw = (Math.PI / 2) * (k + spring(u, 5.5, 2));
        const y = (i - 1) * (0.3 + 0.55 * spread);
        const tf = (p: Vec3) => {
          const r = rotXYZ(p, 0, tw + 0.785);
          return rotXYZ([r[0], r[1] + y, r[2]], 0.62, 0);
        };
        const top = i === 0;
        const b = box(0.95, 0.11, 0.95, tf, mix('#000', top ? accent : color, 0.5));
        b[2].tint = top ? accent : color;
        if (top) b[2].emit = 0.25;
        faces.push(...b.map((q) => ({ ...q, bias: (i - 1) * 0.6 })));
        if (top) topC = proj(tf([0, 0, 0]), cx, cy, R, 4);
      }
      const floor = w * 0.88;
      shadow(ctx, cx, floor, R * (1.5 - 0.2 * spread), R * 0.2, 0.5 - 0.12 * spread);
      glow(ctx, cx, floor, R * 1.3, accent, 0.22, 1, 0.18);
      glow(ctx, topC[0], topC[1], R * 1.1, accent, 0.2 + 0.25 * spread);
      const paint = (c: CanvasRenderingContext2D) => drawFaces(c, faces, cx, cy, R, 4, { edge: color, lw: Math.max(0.6, w * 0.008), spec: 0.6 });
      reflect(ctx, w, floor, 0.14, paint, 0.1);
      paint(ctx);
    },
  },
  'LayerStack',
);

export const layerStackMeta: LoaderMeta = {
  id: 'layer-stack',
  name: 'Layer Stack',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Three thick plates spring apart, twist in cascade, and settle back into a stack.',
  tags: ['layers', 'stack', 'plates', 'twist'],
  component: LayerStack,
};
