import { createCanvasLoader, clamp, easeInOutQuint, mix, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { drawFaces, glow, type Face } from './_solid';
import { rotXYZ } from './_utils';

const U = 26, V = 10, RM = 0.78, RT = 0.33;
const STEP = 1.5;

type Q = { p: Vec3[]; c: Vec3; tone: number };
const QUADS: Q[] = [];
const pt = (u: number, v: number): Vec3 => {
  const a = (u / U) * TAU, b = (v / V) * TAU;
  const r = RM + RT * Math.cos(b);
  return [r * Math.cos(a), RT * Math.sin(b), r * Math.sin(a)];
};
for (let i = 0; i < U; i++)
  for (let j = 0; j < V; j++) {
    const a = ((i + 0.5) / U) * TAU, b = ((j + 0.5) / V) * TAU;
    QUADS.push({
      p: [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)],
      c: [RM * Math.cos(a), 0, RM * Math.sin(a)],
      tone: (1 - Math.sin(b)) / 2, // 1 on one flat side, 0 on the other
    });
  }

/** A lit two-tone torus that flips over in eased half turns, lifting as it passes edge-on. */
export const TorusSpin = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = Math.floor(t / STEP), f = t / STEP - k;
      const e = easeInOutQuint(clamp(f / 0.7));
      const flip = Math.PI * (k + e);
      const lift = Math.sin(Math.PI * e);
      const cx = w / 2, cy = w * (0.47 - 0.05 * lift), R = w * 0.35;
      const T = (p: Vec3) => rotXYZ(rotXYZ(p, flip, 0, 0), -1.0 + 0.0, 0.0, 0.35);
      const faces: Face[] = QUADS.map((q) => ({
        p: q.p.map(T),
        o: T(q.c),
        tint: mix(color, accent, q.tone * q.tone),
        emit: 0.15 * q.tone,
      }));
      glow(ctx, cx, w * 0.88, R * 0.8 * (1 - 0.3 * lift), accent, 0.35 - 0.15 * lift, 1, 0.18);
      glow(ctx, cx, cy, R * 0.9, accent, 0.22 + 0.25 * lift);
      drawFaces(ctx, faces, cx, cy, R, 4, { spec: 0.5, amb: 0.2 });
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
  description: 'A lit two-tone torus flips over in eased half turns, lifting as it goes edge-on.',
  tags: ['torus', 'donut', 'flip', 'solid'],
  component: TorusSpin,
};
