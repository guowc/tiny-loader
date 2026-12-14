import { SvgLoader, useUid, project, type LoaderMeta, type LoaderProps, type Vec3 } from '../../lib';
import { attrs, near01, nodes, rotXYZ } from './_utils';

type Vec4 = [number, number, number, number];
const V: Vec4[] = [];
for (let i = 0; i < 16; i++) V.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
const E: [number, number][] = [];
for (let i = 0; i < 16; i++) for (let b = 1; b < 16; b <<= 1) if (!(i & b)) E.push([i, i | b]);

/** A hypercube rotating through the 4th dimension, projected 4D → 3D → 2D. */
export function Tesseract(props: LoaderProps) {
  const halo = useUid('tess-halo');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const a = t * 0.7, b = t * 0.33;
        const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
        const W: number[] = [];
        const P = V.map(([x, y, z, w]) => {
          // XW rotation then ZW rotation
          const x1 = x * ca - w * sa, w1 = x * sa + w * ca;
          const z1 = z * cb - w1 * sb, w2 = z * sb + w1 * cb;
          const k = 2.2 / (3.2 - w2);
          W.push((w2 + 2) / 4);
          const p: Vec3 = rotXYZ([x1 * k, y * k, z1 * k], 0.42, 0.55 + t * 0.12);
          return project(p, 50, 50, 18, 6);
        });
        const outer = nodes<SVGLineElement>(svg, 'o');
        const inner = nodes<SVGLineElement>(svg, 'i');
        E.forEach(([i, j], n) => {
          const p = P[i], q = P[j];
          const w = (W[i] + W[j]) / 2;
          const d = near01((p[3] + q[3]) / 2, 2.6);
          const xy = { x1: p[0], y1: p[1], x2: q[0], y2: q[1] };
          attrs(outer[n], { ...xy, 'stroke-opacity': (0.12 + 0.88 * w * w) * (0.45 + 0.55 * d) });
          attrs(inner[n], { ...xy, 'stroke-opacity': 1.0 * (1 - w) * (0.45 + 0.55 * d) });
        });
        nodes<SVGCircleElement>(svg, 'v').forEach((c, i) => {
          attrs(c, { cx: P[i][0], cy: P[i][1], r: 0.5 + 1.5 * W[i], 'fill-opacity': 0.3 + 0.7 * W[i] });
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity="0.22" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="30" fill={`url(#${halo})`} />
          <g stroke={accent} strokeWidth="1.1" strokeLinecap="round">
            {E.map((_, i) => <line key={i} data-i="" />)}
          </g>
          <g stroke={color} strokeWidth="1.3" strokeLinecap="round">
            {E.map((_, i) => <line key={i} data-o="" />)}
          </g>
          <g fill={color}>
            {V.map((_, i) => <circle key={i} data-v="" r="1" />)}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const tesseractMeta: LoaderMeta = {
  id: 'tesseract-spin',
  name: 'Tesseract',
  category: 'pseudo-3d',
  renderer: 'svg',
  dimension: 'pseudo-3d',
  description: 'A hypercube turning inside out through the fourth dimension.',
  tags: ['tesseract', '4d', 'hypercube', 'wireframe'],
  component: Tesseract,
};
