import { createCanvasLoader, clamp, mix, type LoaderMeta, type Vec3 } from '../../lib';
import { box, drawFaces, glow, proj, rotAxis, shadow, spring, type Face } from './_solid';
import { rotXYZ } from './_utils';

const PERIOD = 1.9;
const GAP = 0.68;
const AXIS: Vec3 = [Math.SQRT1_2, 0, -Math.SQRT1_2];

/** A tilted 3×3 board of thick tiles; a diagonal wave flips each one over with a springy lift. */
export const FlipTiles = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w * 0.5, R = w * 0.33;
      const k = Math.floor(t / PERIOD), f = t / PERIOD - k;
      const view = (p: Vec3) => rotXYZ(rotXYZ(p, 0, 0.785), 0.95, 0);
      const faces: Face[] = [];
      const glows: [number, number, number][] = [];
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) {
          const d = (i + j) / 4; // 0..1 along the diagonal
          const u = clamp((f - d * 0.42) / 0.5);
          const e = spring(u, 6, 2.2);
          const ang = Math.PI * (k + e);
          const lift = Math.sin(Math.PI * clamp(u * 1.15)) * 0.42;
          const pos: Vec3 = [(i - 1) * GAP, -lift, (j - 1) * GAP];
          const tf = (p: Vec3) => {
            const r = rotAxis(p, AXIS, ang);
            return view([r[0] + pos[0], r[1] + pos[1], r[2] + pos[2]]);
          };
          const b = box(0.29, 0.055, 0.29, tf, mix('#000', color, 0.55));
          b[2].tint = color;
          b[3].tint = accent;
          b[3].emit = 0.25;
          faces.push(...b);
          if (lift > 0.02) {
            const c = proj(tf([0, 0, 0]), cx, cy, R, 4);
            glows.push([c[0], c[1], lift]);
          }
        }
      shadow(ctx, cx, cy + R * 0.42, R * 1.35, R * 0.62, 0.4);
      for (const [x, y, l] of glows) glow(ctx, x, y, R * 0.55, accent, l * 0.7);
      drawFaces(ctx, faces, cx, cy, R, 4, { lw: Math.max(0.5, w * 0.006), spec: 0.6 });
    },
  },
  'FlipTiles',
);

export const flipTilesMeta: LoaderMeta = {
  id: 'flip-tiles',
  name: 'Flip Tiles',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A tilted 3×3 board of thick tiles flipping over in a springy diagonal wave.',
  tags: ['tiles', 'board', 'flip', 'wave'],
  component: FlipTiles,
};
