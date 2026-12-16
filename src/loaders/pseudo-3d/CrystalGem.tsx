import { createCanvasLoader, alpha, fract, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { drawFaces, glow, rotAxis, shadow, type Face } from './_solid';
import { rotXYZ } from './_utils';

const N = 8;
const O: Vec3 = [0, 0, 0];
const ring = (r: number, y: number, off = 0): Vec3[] =>
  Array.from({ length: N }, (_, i) => {
    const a = ((i + off) / N) * TAU;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
const TABLE = ring(0.52, -0.62, 0.5);
const GIRDLE = ring(1, -0.22);
const CULET: Vec3 = [0, 1.05, 0];
const PERIOD = 2.4;

/** A faceted brilliant-cut gem spinning with a springy bob; a star glint flashes off its crown each turn. */
export const CrystalGem = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, f = fract(t / PERIOD);
      const bob = Math.sin(t * (TAU / PERIOD)) * 0.06;
      const ay = t * (TAU / PERIOD / 2);
      const cy = w * (0.47 + bob * 0.5);
      const R = w * 0.31;
      const T = (p: Vec3) => rotAxis(rotXYZ(p, 0, ay), [1, 0, 0], 0.38);
      const tb = TABLE.map(T), gd = GIRDLE.map(T), cu = T(CULET);
      const faces: Face[] = [{ p: tb, tint: color, o: O }];
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        // crown: kite between girdle edge and table corner
        faces.push({ p: [gd[i], gd[j], tb[i]], tint: color, o: O });
        faces.push({ p: [tb[(i + N - 1) % N], gd[i], tb[i]], tint: color, o: O });
        // pavilion: long triangles to the culet, tinted with the accent
        faces.push({ p: [gd[i], gd[j], cu], tint: accent, o: O, emit: 0.45 });
      }
      // soft inner light + floor glow
      glow(ctx, cx, cy + R * 0.25, R * 1.25, accent, 0.28);
      shadow(ctx, cx, w * 0.88, R * (0.75 - bob), R * 0.12, 0.45 - bob * 1.5);
      glow(ctx, cx, w * 0.88, R * 0.85, accent, 0.35 - bob * 1.2, 1, 0.16);
      drawFaces(ctx, faces, cx, cy, R, 4.2, { edge: color, lw: Math.max(0.6, w * 0.008), spec: 0.85 });
      // signature glint: a four-point star swells and fades on the crown
      const g = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - 0.18) / 0.32))));
      if (g > 0.01) {
        const gx = cx - R * 0.42, gy = cy - R * 0.66, s = R * 0.55 * g;
        glow(ctx, gx, gy, s * 0.9, '#ffffff', 0.55 * g);
        ctx.fillStyle = alpha('#ffffff', 0.95 * g);
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU + g * 0.6;
          const r = k % 2 ? s * 0.14 : s;
          ctx.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
      }
    },
  },
  'CrystalGem',
);

export const crystalGemMeta: LoaderMeta = {
  id: 'crystal-gem',
  name: 'Crystal Gem',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A faceted gem spins and bobs while a star glint flashes off its crown.',
  tags: ['gem', 'crystal', 'facets', 'sparkle'],
  component: CrystalGem,
};
