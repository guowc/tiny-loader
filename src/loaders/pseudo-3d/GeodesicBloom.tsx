import { SvgLoader, useUid, project, pingPong, lerp, type LoaderMeta, type LoaderProps, type Vec3 } from '../../lib';
import { attrs, near01, nodes, rotXYZ } from './_utils';

const PHI = (1 + Math.sqrt(5)) / 2;
const RAW: Vec3[] = [];
for (const a of [-1, 1]) for (const b of [-PHI, PHI]) RAW.push([0, a, b], [a, b, 0], [b, 0, a]);
const NORM = Math.hypot(1, PHI);
const V: Vec3[] = RAW.map(([x, y, z]) => [x / NORM, y / NORM, z / NORM]);
const E: [number, number][] = [];
for (let i = 0; i < 12; i++)
  for (let j = i + 1; j < 12; j++) {
    const d = Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]);
    if (d < 1.1) E.push([i, j]);
  }
const SEG = 8;

/** An icosahedron whose edges inflate into great-circle arcs, breathing between polyhedron and sphere. */
export function GeodesicBloom(props: LoaderProps) {
  const core = useUid('geo-core');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const m = pingPong(t / 4.4);
        const ax = t * 0.35 + 0.3, ay = t * 0.5;
        const R = 33 - 3 * m;
        const paths = nodes<SVGPathElement>(svg, 'e');
        E.forEach(([i, j], n) => {
          const a = V[i], b = V[j];
          let d = '';
          let zs = 0;
          for (let s = 0; s <= SEG; s++) {
            const u = s / SEG;
            const p: Vec3 = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
            const l = Math.hypot(p[0], p[1], p[2]);
            const k = lerp(1, 1 / l, m);
            const [x, y, , z] = project(rotXYZ([p[0] * k, p[1] * k, p[2] * k], ax, ay), 50, 50, R, 4);
            zs += z;
            d += `${s ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
          }
          const dz = near01(zs / (SEG + 1));
          attrs(paths[n], { d, 'stroke-opacity': 0.12 + 0.88 * dz * dz, 'stroke-width': 0.6 + 0.9 * dz });
        });
        nodes<SVGCircleElement>(svg, 'v').forEach((c, i) => {
          const P = project(rotXYZ(V[i], ax, ay), 50, 50, R, 4);
          const dz = near01(P[3]);
          attrs(c, { cx: P[0], cy: P[1], r: (0.8 + 1.6 * dz) * (0.8 + 0.5 * m), 'fill-opacity': 0.2 + 0.8 * dz });
        });
        attrs(nodes(svg, 'core')[0], { r: R * 1.1, opacity: 0.25 + 0.75 * m });
        attrs(nodes(svg, 'rim')[0], { r: R * 1.04, 'stroke-opacity': 0.22 * m });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={core}>
              <stop offset="0" stopColor={accent} stopOpacity="0.28" />
              <stop offset="0.7" stopColor={accent} stopOpacity="0.08" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle data-core="" cx="50" cy="50" r="30" fill={`url(#${core})`} />
          <circle data-rim="" cx="50" cy="50" r="30" fill="none" stroke={accent} strokeWidth="0.8" />
          <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
            {E.map((_, i) => <path key={i} data-e="" />)}
          </g>
          <g fill={accent}>
            {V.map((_, i) => <circle key={i} data-v="" r="1" />)}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const geodesicBloomMeta: LoaderMeta = {
  id: 'geodesic-bloom',
  name: 'Geodesic Bloom',
  category: 'pseudo-3d',
  renderer: 'svg',
  dimension: 'pseudo-3d',
  description: 'An icosahedron that inflates into a geodesic sphere and back, slowly turning.',
  tags: ['icosahedron', 'sphere', 'morph', 'wireframe'],
  component: GeodesicBloom,
};
