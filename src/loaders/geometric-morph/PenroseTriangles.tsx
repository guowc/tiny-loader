import { SvgLoader, easeInOutQuint, fract, type LoaderMeta, type LoaderProps } from '../../lib';

const LEVELS = 6;
const PERIOD = 1.9;

function tri(r: number) {
  const pts = [0, 1, 2].map((k) => {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3;
    return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
  });
  return pts.join(' ');
}

/** Nested triangles turn 120° in a staggered wave, twisting into a spiral before settling. */
export function PenroseTriangles(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const nodes = svg.querySelectorAll<SVGGElement>('[data-tri]');
        const cyc = t / PERIOD;
        nodes.forEach((n, k) => {
          const local = cyc - k * 0.1;
          const base = Math.floor(local);
          const f = fract(local);
          const e = easeInOutQuint(Math.min(1, f / 0.62));
          const ang = (base + e) * 120;
          n.setAttribute('transform', `translate(50 50) rotate(${ang.toFixed(3)})`);
        });
      }}
    >
      {({ color, accent }) => (
        <>
          {Array.from({ length: LEVELS }, (_, k) => {
            const r = 40 * Math.pow(0.74, k);
            const m = k / (LEVELS - 1);
            return (
              <g key={k} data-tri="" transform="translate(50 50)">
                <polygon
                  points={tri(r)}
                  fill={k === LEVELS - 1 ? accent : 'none'}
                  fillOpacity={0.9}
                  stroke={color}
                  strokeOpacity={0.95 - m * 0.35}
                  strokeWidth={Math.max(1.6, 4.4 - k * 0.5)}
                  strokeLinejoin="round"
                />
                <polygon points={tri(r)} fill="none" stroke={accent} strokeOpacity={m * 0.9} strokeWidth={Math.max(1.6, 4.4 - k * 0.5)} strokeLinejoin="round" />
              </g>
            );
          })}
        </>
      )}
    </SvgLoader>
  );
}

export const penroseTrianglesMeta: LoaderMeta = {
  id: 'geo-penrose-triangles',
  name: 'Penrose Triangles',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'Nested triangles rotate in a staggered wave that twists into a spiral and settles.',
  tags: ['triangle', 'nested', 'spiral', 'rotate'],
  component: PenroseTriangles,
};
