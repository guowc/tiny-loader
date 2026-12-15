import { createCanvasLoader, alpha, mix, fract, lerp, easeInOutCubic, rotX, rotY, type LoaderMeta, type Vec3 } from '../../lib';
import { easeOutBack, win } from './_utils';

const PERIOD = 4.2;
type Face = { pts: Vec3[] };

/** A flat cross-shaped net folds itself up into a cube, snaps its lid shut, turns, and unfolds again. */
export const CubeUnfold = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const p = fract(t / PERIOD);
      const cyc = Math.floor(t / PERIOD);
      // fold: sides, then lid (with snap); unfold reverse
      const sides = easeInOutCubic(win(p, 0.06, 0.2)) * (1 - easeInOutCubic(win(p, 0.8, 0.16)));
      const lidIn = easeOutBack(win(p, 0.14, 0.2), 2.2);
      const lidOut = easeInOutCubic(win(p, 0.72, 0.12));
      const lid = lidIn * (1 - lidOut);
      const closed = sides * Math.min(1, lid);
      const A = (Math.PI / 2) * sides;
      const B = (Math.PI / 2) * lid;
      const H = Math.PI / 2;
      // net in XZ plane, y up. bottom face at y=0
      const faces: Face[] = [];
      faces.push({ pts: [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]] });
      const flap = (dir: [number, number]): Vec3[] => {
        // dir: unit along X or Z
        const [dx, dz] = dir;
        const ox = 1 + 2 * Math.cos(A), oy = 2 * Math.sin(A);
        const px = -dz, pz = dx; // perpendicular
        const P = (u: number, v: number, s: number): Vec3 => [dx * u + px * s, v, dz * u + pz * s];
        return [P(1, 0, -1), P(ox, oy, -1), P(ox, oy, 1), P(1, 0, 1)];
      };
      faces.push({ pts: flap([1, 0]) }, { pts: flap([-1, 0]) }, { pts: flap([0, 1]) }, { pts: flap([0, -1]) });
      // lid hinged to the +X flap's outer edge
      const ox = 1 + 2 * Math.cos(A), oy = 2 * Math.sin(A);
      const lx = ox + 2 * Math.cos(A + B), ly = oy + 2 * Math.sin(A + B);
      faces.push({ pts: [[ox, oy, -1], [lx, ly, -1], [lx, ly, 1], [ox, oy, 1]] });
      void H;
      // centre the shape: flat net centroid ≈ (0.33,0,0); cube centre (0,1,0)
      const c: Vec3 = [lerp(1, 0, sides), lerp(0, 1, sides), 0];
      const spin = 0.6 + (cyc + easeInOutCubic(win(p, 0.42, 0.26))) * (Math.PI / 2);
      const tiltX = lerp(-1.05, -0.55, sides);
      const scale = w * lerp(0.085, 0.2, closed);
      const F = 6;
      const cx = w / 2, cy = w * (0.5 + 0.02 * closed);
      const tf = (v: Vec3) => {
        let q: Vec3 = [v[0] - c[0], v[1] - c[1], v[2] - c[2]];
        q = rotY(q, spin);
        q = rotX(q, tiltX);
        return q;
      };
      // glow
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.42);
      g.addColorStop(0, alpha(accent, 0.18 + 0.22 * closed));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, w);
      const drawn = faces.map((f) => {
        const q = f.pts.map(tf);
        const z = q.reduce((s, v) => s + v[2], 0) / 4;
        const s2 = q.map((v) => {
          const k = F / (F + v[2]);
          return [cx + v[0] * scale * k, cy - v[1] * scale * k] as [number, number];
        });
        // screen-space winding → which side faces us
        const [a, b, d] = [s2[0], s2[1], s2[3]];
        const cross = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
        return { s2, z, cross };
      });
      drawn.sort((m, n) => n.z - m.z);
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1, w * 0.022);
      for (const f of drawn) {
        ctx.beginPath();
        f.s2.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        const shade = Math.min(1, Math.abs(f.cross) / (scale * scale * 4));
        const inside = f.cross > 0;
        ctx.fillStyle = inside ? mix(accent, color, 0.1, 0.35 + 0.35 * shade) : alpha(color, 0.12 + 0.3 * shade);
        ctx.fill();
        ctx.strokeStyle = inside ? alpha(accent, 0.95) : alpha(color, 0.95);
        ctx.stroke();
      }
    },
  },
  'CubeUnfold',
);

export const cubeUnfoldMeta: LoaderMeta = {
  id: 'geo-cube-unfold',
  name: 'Cube Unfold',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A flat cross-shaped net folds itself into a cube, snaps the lid shut, turns, and unfolds again.',
  tags: ['cube', 'net', 'fold', 'unfold', '3d'],
  component: CubeUnfold,
};
