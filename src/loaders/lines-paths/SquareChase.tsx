import { SvgLoader, useUid, easeInOutCubic, fract, type LoaderMeta, type LoaderProps } from '../../lib';

const SIZES = [80, 60, 40, 20];

/** Nested squares with stroke segments that chase around, snapping corner to corner. */
export function SquareChase(props: LoaderProps) {
  const id = useUid('sqc');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        svg.querySelectorAll<SVGRectElement>('[data-seg]').forEach((r, i) => {
          const u = t * 1.25 - i * 0.18;
          const step = Math.floor(u) + easeInOutCubic(fract(u)); // one side per step
          const dir = i % 2 ? -1 : 1;
          // segment stretches mid-move and settles to a short dash at the corners
          const stretch = Math.sin(Math.PI * fract(u));
          const len = 9 + 14 * stretch;
          const pos = (step * 25 * dir) % 100;
          r.setAttribute('stroke-dasharray', `${len} ${100 - len}`);
          r.setAttribute('stroke-dashoffset', `${-(pos - (dir > 0 ? len : 0))}`);
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="10" y1="10" x2="90" y2="90">
              <stop offset="0" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
          </defs>
          {SIZES.map((s, i) => {
            const o = 50 - s / 2;
            const rx = Math.max(1.5, s * 0.08);
            return (
              <g key={i}>
                <rect x={o} y={o} width={s} height={s} rx={rx} fill="none" stroke={color} strokeOpacity={0.08} strokeWidth="3.6" />
                <rect data-seg="" x={o} y={o} width={s} height={s} rx={rx} pathLength={100} fill="none" stroke={`url(#${id})`} strokeOpacity={1 - i * 0.12} strokeWidth="3.6" strokeLinecap="round" />
              </g>
            );
          })}
        </>
      )}
    </SvgLoader>
  );
}

export const squareChaseMeta: LoaderMeta = {
  id: 'square-chase',
  name: 'Square Chase',
  category: 'lines-paths',
  renderer: 'svg',
  dimension: '2d',
  description: 'Nested squares whose stroke segments chase around, snapping corner to corner.',
  tags: ['squares', 'dash', 'chase', 'concentric', 'stroke'],
  component: SquareChase,
};
