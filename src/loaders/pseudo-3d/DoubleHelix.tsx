import { SvgLoader, project, TAU, type LoaderMeta, type LoaderProps, type Vec3 } from '../../lib';
import { attrs, near01, nodes, rotXYZ } from './_utils';

const N = 14;
const TWIST = TAU / 11;
const SAMPLES = 64;

/** A DNA double helix spinning along its axis, base pairs depth-sorted. */
export function DoubleHelix(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const spin = t * 1.5;
        const pt = (u: number, side: number): Vec3 => {
          const a = u * TWIST + spin + side * Math.PI;
          const x = (u / (N - 1)) * 2 - 1;
          return rotXYZ([x * 1.3, Math.sin(a) * 0.5, Math.cos(a) * 0.5], 0, 0.25, -0.4);
        };
        // backbones
        nodes<SVGPathElement>(svg, 'bb').forEach((path, side) => {
          let d = '';
          for (let i = 0; i <= SAMPLES; i++) {
            const [x, y] = project(pt((i / SAMPLES) * (N - 1), side), 50, 50, 29, 4);
            d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
          }
          path.setAttribute('d', d);
        });
        const dots = nodes<SVGCircleElement>(svg, 'd');
        const rungs = nodes<SVGLineElement>(svg, 'r');
        const layer = nodes<SVGGElement>(svg, 'layer')[0];
        const order: [number, Element][] = [];
        for (let i = 0; i < N; i++) {
          const taper = Math.pow(Math.sin((Math.PI * (i + 0.5)) / N), 0.6);
          const A = project(pt(i, 0), 50, 50, 29, 4);
          const B = project(pt(i, 1), 50, 50, 29, 4);
          [A, B].forEach((P, side) => {
            const d = near01(P[3], 0.7);
            attrs(dots[i * 2 + side], { cx: P[0], cy: P[1], r: (1 + 1.9 * d) * P[2], 'fill-opacity': taper * (0.25 + 0.75 * d) });
            order.push([P[3], dots[i * 2 + side]]);
          });
          const dm = near01((A[3] + B[3]) / 2, 0.7);
          attrs(rungs[i], { x1: A[0], y1: A[1], x2: B[0], y2: B[1], 'stroke-opacity': taper * (0.12 + 0.3 * dm) });
          order.push([(A[3] + B[3]) / 2 + 0.01, rungs[i]]);
        }
        order.sort((p, q) => q[0] - p[0]);
        for (const [, el] of order) layer.appendChild(el);
      }}
    >
      {({ color, accent }) => (
        <>
          <path data-bb="" fill="none" stroke={color} strokeOpacity="0.14" strokeWidth="1" />
          <path data-bb="" fill="none" stroke={accent} strokeOpacity="0.2" strokeWidth="1" />
          <g data-layer="" strokeLinecap="round">
            {Array.from({ length: N }, (_, i) => (
              <line key={i} data-r="" stroke={color} strokeWidth="1" />
            ))}
            {Array.from({ length: N * 2 }, (_, i) => (
              <circle key={i} data-d="" r="1" fill={i % 2 ? accent : color} />
            ))}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const doubleHelixMeta: LoaderMeta = {
  id: 'double-helix',
  name: 'Double Helix',
  category: 'pseudo-3d',
  renderer: 'svg',
  dimension: 'pseudo-3d',
  description: 'A DNA double helix spinning on its axis with depth-sorted base pairs.',
  tags: ['dna', 'helix', 'bio', 'spin'],
  component: DoubleHelix,
};
