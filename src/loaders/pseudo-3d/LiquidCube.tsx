import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { cross, dot, drawFaces, glow, norm, polyPath, proj, reflect, shadow, sub, type Face } from './_solid';
import { rotXYZ } from './_utils';

const P = 2.6;
const FOV = 4;
const G = 1; // glass half size
const L = 0.86; // liquid half size (glass wall thickness)
const QUADS = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]];
const corners = (h: number): Vec3[] => Array.from({ length: 8 }, (_, i) => [i & 1 ? h : -h, i & 2 ? h : -h, i & 4 ? h : -h]);
const CG = corners(G), CL = corners(L);

/** Keep the part of a polygon where dot(p, u) >= h (screen y is down, so "below the surface"). */
function clip(poly: Vec3[], u: Vec3, h: number, cut: Vec3[]): Vec3[] {
  const out: Vec3[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = dot(a, u) - h, db = dot(b, u) - h;
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) {
      const t = da / (da - db);
      const q: Vec3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      out.push(q);
      cut.push(q);
    }
  }
  return out;
}

/** A glass cube rocks side to side while the glowing liquid inside sloshes and settles level. */
export const LiquidCube = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const ph = (t / P) * TAU;
      const rock = 0.3 * Math.sin(ph);
      // the surface lags the glass and overshoots a little: a damped slosh
      const slosh = -0.34 * Math.sin(ph - 1.1) + 0.05 * Math.sin(2 * ph - 0.6);
      const yaw = 0.62 + 0.28 * Math.sin(ph * 0.5);
      const bob = 0.03 * Math.sin(2 * ph);
      const cx = w / 2, cy = w * (0.46 + bob * 0.3), R = w * 0.19, floor = w * 0.84;
      const world = (p: Vec3) => rotXYZ(rotXYZ(p, 0, yaw), 0, 0, rock);
      const view = (p: Vec3) => rotXYZ(p, 0.5, 0);
      // surface normal in world space (pointing down into the liquid), tilted by the slosh
      const u: Vec3 = [Math.sin(slosh), Math.cos(slosh), 0];
      const h = -0.08;

      const gw = CG.map(world);
      const lw = CL.map(world);
      const liquid: Face[] = [];
      const cut: Vec3[] = [];
      const O = view([0, 0.4, 0]);
      for (const q of QUADS) {
        const poly = clip(q.map((i) => lw[i]), u, h, cut);
        if (poly.length >= 3) liquid.push({ p: poly.map(view), tint: accent, o: O, emit: 0.35 });
      }
      // the free surface: order the cut points around their centroid in the surface plane
      if (cut.length >= 3) {
        const c: Vec3 = [0, 0, 0];
        for (const p of cut) { c[0] += p[0] / cut.length; c[1] += p[1] / cut.length; c[2] += p[2] / cut.length; }
        const e1 = norm(cross(u, [0, 0, 1]));
        const e2 = cross(u, e1);
        const ring = cut
          .map((p) => { const d = sub(p, c); return { p, a: Math.atan2(dot(d, e2), dot(d, e1)) }; })
          .sort((a, b) => a.a - b.a)
          .filter((v, i, arr) => i === 0 || Math.abs(v.a - arr[i - 1].a) > 1e-4)
          .map((v) => view(v.p));
        liquid.push({ p: ring, tint: mix(accent, '#ffffff', 0.32), o: O, emit: 0.55 });
      }
      const glass = QUADS.map((q) => q.map((i) => view(gw[i])));
      const gc = view([0, 0, 0]);

      const S = (p: Vec3) => proj(p, cx, cy, R, FOV);
      const paintGlass = (c: CanvasRenderingContext2D, front: boolean) => {
        for (const f of glass) {
          const n = norm(cross(sub(f[1], f[0]), sub(f[2], f[0])));
          const m: Vec3 = [(f[0][0] + f[2][0]) / 2, (f[0][1] + f[2][1]) / 2, (f[0][2] + f[2][2]) / 2];
          const out = dot(n, sub(m, gc)) < 0 ? -1 : 1;
          const faceCam = dot([n[0] * out, n[1] * out, n[2] * out], [m[0], m[1], m[2] + FOV]) < 0;
          if (faceCam !== front) continue;
          const s = f.map((p) => [...S(p)]);
          polyPath(c, s);
          const nz = Math.abs(n[2]);
          const top = Math.max(0, -n[1] * out);
          const x0 = Math.min(...s.map((p) => p[0])), y0 = Math.min(...s.map((p) => p[1]));
          const x1 = Math.max(...s.map((p) => p[0])), y1 = Math.max(...s.map((p) => p[1]));
          const g = c.createLinearGradient(x0, y0, x1, y1);
          if (front) {
            g.addColorStop(0, alpha('#ffffff', 0.22 + 0.16 * top));
            g.addColorStop(0.5, alpha(color, 0.07));
            g.addColorStop(1, alpha(color, 0.14 + 0.14 * (1 - nz)));
          } else {
            g.addColorStop(0, alpha(color, 0.1));
            g.addColorStop(1, alpha(color, 0.2));
          }
          c.fillStyle = g;
          c.fill();
          c.lineJoin = 'round';
          c.lineWidth = w * (front ? 0.022 : 0.014);
          // thick rounded glass edge: brighter where the face turns away (fresnel)
          c.strokeStyle = alpha(mix(color, '#ffffff', 0.5), front ? 0.32 + 0.5 * (1 - nz) : 0.12);
          c.stroke();
        }
      };
      const paintAll = (c: CanvasRenderingContext2D) => {
        paintGlass(c, false);
        drawFaces(c, liquid, cx, cy, R, FOV, { lw: Math.max(0.5, w * 0.006), spec: 0.5, amb: 0.35, alpha: 0.92 });
        // meniscus: a bright line where the surface meets the glass
        const cap = liquid[liquid.length - 1];
        if (cap && cut.length >= 3) {
          polyPath(c, cap.p.map((p) => [...S(p)]));
          c.lineWidth = w * 0.014;
          c.strokeStyle = alpha(mix(accent, '#ffffff', 0.7), 0.75);
          c.stroke();
        }
        paintGlass(c, true);
      };

      // floor: soft contact shadow, a pool of accent light the liquid casts, and a glossy reflection
      const sq = 1 - 0.1 * Math.abs(rock);
      shadow(ctx, cx, floor, R * 1.45 * sq, R * 0.22, 0.4);
      glow(ctx, cx, floor, R * 1.7, accent, 0.22, 1, 0.2);
      reflect(ctx, w, floor, 0.22, paintAll, 0.16);
      glow(ctx, cx, cy + R * 0.35, R * 1.7, accent, 0.18 + 0.1 * Math.abs(Math.sin(ph - 1.1)));
      paintAll(ctx);

      // specular streak across the front glass: a soft diagonal sheen that drifts as it rocks
      const sx = cx - R * (0.55 + 0.35 * rock), sy = cy - R * 0.55;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.85 + rock);
      const sg = ctx.createLinearGradient(0, -R * 0.12, 0, R * 0.12);
      sg.addColorStop(0, alpha('#ffffff', 0));
      sg.addColorStop(0.5, alpha('#ffffff', 0.42));
      sg.addColorStop(1, alpha('#ffffff', 0));
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 0.5, R * 0.08, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    },
  },
  'LiquidCube',
);

export const liquidCubeMeta: LoaderMeta = {
  id: 'liquid-cube',
  name: 'Liquid Cube',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A glass cube rocks side to side while the glowing liquid inside sloshes and settles level.',
  tags: ['glass', 'liquid', 'slosh', 'cube'],
  component: LiquidCube,
};
