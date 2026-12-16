import { createCanvasLoader, clamp, easeInOutQuint, mix, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { DARK, dot, glow, LIGHT, norm, reflect, shadow } from './_solid';
import { rotXYZ } from './_utils';

const U = 40, V = 10, RM = 0.78, RT = 0.33;
const STEP = 1.5;
const FOV = 4;
const HALF = norm([LIGHT[0], LIGHT[1], LIGHT[2] - 1]);

// vertex grid: position, analytic normal, two-tone weight
type Vx = { p: Vec3; n: Vec3; tone: number };
const GRID: Vx[][] = [];
for (let i = 0; i <= U; i++) {
  const row: Vx[] = [];
  for (let j = 0; j <= V; j++) {
    const a = (i / U) * TAU, b = (j / V) * TAU;
    const r = RM + RT * Math.cos(b);
    row.push({
      p: [r * Math.cos(a), RT * Math.sin(b), r * Math.sin(a)],
      n: [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)],
      tone: (1 - Math.sin(b)) / 2,
    });
  }
  GRID.push(row);
}

/** A glossy two-tone torus that flips over in eased half turns, lifting as it passes edge-on. */
export const TorusSpin = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = Math.floor(t / STEP), f = t / STEP - k;
      const e = easeInOutQuint(clamp(f / 0.7));
      const flip = Math.PI * (k + e);
      const lift = Math.sin(Math.PI * e);
      const cx = w / 2, cy = w * (0.45 - 0.05 * lift), R = w * 0.33;
      const T = (p: Vec3) => rotXYZ(rotXYZ(p, flip, 0, 0), -1.0, 0.0, 0.35);
      // per-vertex smooth shading (lambert + sharp specular + fresnel), evaluated once per frame
      const sv = GRID.map((row) =>
        row.map((v) => {
          const p = T(v.p), n = T(v.n);
          const kk = FOV / (FOV + p[2]);
          const lum = 0.2 + 0.8 * Math.max(0, dot(n, LIGHT));
          const sp = Math.pow(Math.max(0, dot(n, HALF)), 36) * 0.95;
          const fr = Math.pow(clamp(1 - Math.abs(n[2])), 3) * 0.35;
          let c = mix(DARK, mix(color, accent, v.tone * v.tone), clamp(lum + 0.12 * v.tone));
          c = mix(c, '#ffffff', clamp(sp + fr));
          return { x: cx + p[0] * R * kk, y: cy + p[1] * R * kk, z: p[2], n, c };
        }),
      );
      const quads: { z: number; i: number; j: number }[] = [];
      for (let i = 0; i < U; i++)
        for (let j = 0; j < V; j++) {
          const a = sv[i][j], b = sv[i + 1][j], c = sv[i + 1][j + 1], d = sv[i][j + 1];
          const cz = (a.z + b.z + c.z + d.z) / 4;
          // back-face cull: skip quads whose averaged normal points away from the camera
          if (a.n[2] + b.n[2] + c.n[2] + d.n[2] > 0.3) continue;
          quads.push({ z: cz, i, j });
        }
      quads.sort((p, q) => q.z - p.z);
      const paint = (g: CanvasRenderingContext2D) => {
        g.lineJoin = 'round';
        g.lineWidth = Math.max(0.6, w * 0.007);
        for (const q of quads) {
          const a = sv[q.i][q.j], b = sv[q.i + 1][q.j], c = sv[q.i + 1][q.j + 1], d = sv[q.i][q.j + 1];
          // gradient across the tube (v direction) blends the vertex shades: no flat facets
          const gr = g.createLinearGradient((a.x + b.x) / 2, (a.y + b.y) / 2, (c.x + d.x) / 2, (c.y + d.y) / 2);
          gr.addColorStop(0, mix(a.c, b.c, 0.5));
          gr.addColorStop(1, mix(c.c, d.c, 0.5));
          g.beginPath();
          g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y);
          g.closePath();
          g.fillStyle = gr;
          g.strokeStyle = gr;
          g.fill();
          g.stroke();
        }
      };
      const floor = w * 0.87;
      shadow(ctx, cx, floor, R * (0.95 - 0.3 * lift), R * 0.13, 0.45 - 0.15 * lift);
      glow(ctx, cx, floor, R * 0.9 * (1 - 0.3 * lift), accent, 0.3 - 0.12 * lift, 1, 0.18);
      glow(ctx, cx, cy, R * 0.9, accent, 0.2 + 0.25 * lift);
      reflect(ctx, w, floor, 0.16, paint, 0.12);
      paint(ctx);
    },
  },
  'TorusSpin',
);

export const torusSpinMeta: LoaderMeta = {
  id: 'torus-spin',
  name: 'Torus Spin',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A glossy two-tone torus flips over in eased half turns, lifting as it goes edge-on.',
  tags: ['torus', 'donut', 'flip', 'solid'],
  component: TorusSpin,
};
