import { fract, SvgLoader, useUid, project, easeInOutQuint, clamp, type LoaderMeta, type LoaderProps, type Vec3 } from '../../lib';
import { attrs, near01, nodes, rotXYZ } from './_utils';

const V: Vec3[] = [];
for (let i = 0; i < 8; i++) V.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
const E: [number, number][] = [];
for (let i = 0; i < 8; i++) for (let b = 1; b < 8; b <<= 1) if (!(i & b)) E.push([i, i | b]);
const STEP = 1.25;

/** A glowing wireframe cube that tumbles in eased quarter turns, alternating axes. */
export function TumblingCube(props: LoaderProps) {
  const glow = useUid('tcube-glow');
  const shadow = useUid('tcube-shadow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / STEP);
        const f = fract(t / STEP);
        const e = easeInOutQuint(clamp((f - 0.12) / 0.88));
        const a = (Math.PI / 2) * e;
        const lift = Math.sin(Math.PI * e);
        const cy = 47 - lift * 4;
        const P = V.map((v) => {
          const r = k % 2 ? rotXYZ(v, 0, a) : rotXYZ(v, a, 0);
          return project(rotXYZ(r, -0.5, 0.62), 50, cy, 17, 5);
        });
        const lines = nodes<SVGLineElement>(svg, 'e');
        const glows = nodes<SVGLineElement>(svg, 'g');
        E.forEach(([i, j], n) => {
          const p = P[i], q = P[j];
          const d = near01((p[3] + q[3]) / 2, 1.5);
          const xy = { x1: p[0], y1: p[1], x2: q[0], y2: q[1] };
          attrs(lines[n], { ...xy, 'stroke-opacity': 0.18 + 0.82 * d * d, 'stroke-width': 0.8 + 0.9 * d });
          attrs(glows[n], { ...xy, 'stroke-opacity': (0.35 + 0.45 * lift) * d });
        });
        nodes<SVGCircleElement>(svg, 'v').forEach((c, i) => {
          const d = near01(P[i][3], 1.8);
          attrs(c, { cx: P[i][0], cy: P[i][1], r: 0.6 + 1.6 * d, 'fill-opacity': 0.25 + 0.75 * d });
        });
        attrs(nodes(svg, 's')[0], { rx: 24 - lift * 5, 'fill-opacity': 0.35 - lift * 0.15 });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1.8" />
            </filter>
            <radialGradient id={shadow}>
              <stop offset="0" stopColor={accent} stopOpacity="0.6" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse data-s="" cx="50" cy="88" rx="24" ry="4" fill={`url(#${shadow})`} />
          <g filter={`url(#${glow})`} stroke={accent} strokeWidth="3.2" strokeLinecap="round">
            {E.map((_, i) => <line key={i} data-g="" />)}
          </g>
          <g stroke={color} strokeLinecap="round">
            {E.map((_, i) => <line key={i} data-e="" />)}
          </g>
          <g fill={color}>
            {V.map((_, i) => <circle key={i} data-v="" r="1" />)}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const tumblingCubeMeta: LoaderMeta = {
  id: 'tumbling-cube',
  name: 'Tumbling Cube',
  category: 'pseudo-3d',
  renderer: 'svg',
  dimension: 'pseudo-3d',
  description: 'A glowing wireframe cube tumbling in eased quarter turns over a soft shadow.',
  tags: ['cube', 'wireframe', 'tumble', 'glow'],
  component: TumblingCube,
};
