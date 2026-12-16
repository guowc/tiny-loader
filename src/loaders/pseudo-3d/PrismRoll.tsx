import { createCanvasLoader, clamp, easeInOutCubic, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { drawFaces, glow, proj, reflect, shadow, type Face } from './_solid';
import { rotXYZ } from './_utils';

const STEP = 1.0;
const RC = 0.62; // circumradius of the triangular section
const L = 0.8; // half length
const FLOOR = 0.62;

/** A triangular prism tips over edge to edge, rocking over a glossy floor with a glow at each landing. */
export const PrismRoll = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w * 0.42, R = w * 0.36, fov = 4;
      const k = Math.floor(t / STEP), f = t / STEP - k;
      const e = easeInOutCubic(clamp(f / 0.62));
      const th = ((k + e) * TAU) / 3;
      const view = (p: Vec3) => rotXYZ(p, 0.3, -0.95);
      // section vertices, rolled; centroid rides on the lowest one (exact rolling height)
      const sec = [0, 1, 2].map((i) => {
        const a = th + (i / 3) * TAU + Math.PI / 2;
        return [Math.cos(a) * RC, Math.sin(a) * RC] as const;
      });
      const low = Math.max(...sec.map((s) => s[1]));
      const oy = FLOOR - low;
      const V = (i: number, z: number) => view([sec[i][0], sec[i][1] + oy, z]);
      const o = view([0, oy, 0]);
      const faces: Face[] = [
        { p: [V(0, -L), V(1, -L), V(2, -L)], tint: accent, o, emit: 0.6 },
        { p: [V(0, L), V(1, L), V(2, L)], tint: accent, o, emit: 0.6 },
      ];
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3;
        faces.push({ p: [V(i, -L), V(j, -L), V(j, L), V(i, L)], tint: color, o });
      }
      // landing glow under the contact edge
      const land = Math.exp(-Math.pow((f - 0.62) / 0.1, 2)) + Math.exp(-Math.pow((f + 0.38) / 0.1, 2));
      const c = proj(view([0, FLOOR, 0]), cx, cy, R, fov);
      shadow(ctx, c[0], c[1], R * 0.85, R * 0.24, 0.5);
      glow(ctx, c[0], c[1], R * 0.75, accent, 0.25 + 0.5 * land, 1, 0.35);
      const paint = (g: CanvasRenderingContext2D) => drawFaces(g, faces, cx, cy, R, fov, { edge: color, lw: Math.max(0.6, w * 0.009), spec: 0.65 });
      reflect(ctx, w, c[1], 0.16, paint, 0.14);
      paint(ctx);
    },
  },
  'PrismRoll',
);

export const prismRollMeta: LoaderMeta = {
  id: 'prism-roll',
  name: 'Prism Roll',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A triangular prism tips edge over edge over a glossy floor, glowing as it lands.',
  tags: ['prism', 'roll', 'tumble', 'solid'],
  component: PrismRoll,
};
