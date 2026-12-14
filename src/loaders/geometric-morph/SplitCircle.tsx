import { SvgLoader, easeInOutCubic, clamp, fract, type LoaderMeta, type LoaderProps } from '../../lib';

const PERIOD = 3;
const R = 30;
// quarter k spans angles [k*90, k*90+90] (y down): signs of its x/y direction
const SIGN: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

/** A disc splits into halves, then quarters, spins a quarter turn as a cluster, and closes back into one. */
export function SplitCircle(props: LoaderProps) {
  const quarter = `M0 0L${R} 0A${R} ${R} 0 0 1 0 ${R}Z`;
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const cyc = t / PERIOD;
        const p = fract(cyc);
        const e = (a: number, d: number) => easeInOutCubic(clamp((p - a) / d));
        const halves = e(0.02, 0.24) * (1 - e(0.66, 0.28));
        const quarters = e(0.18, 0.24) * (1 - e(0.62, 0.28));
        const spin = (Math.floor(cyc) + e(0.36, 0.34)) * 90;
        const gap = 1.2;
        svg.querySelector('[data-rot]')!.setAttribute('transform', `rotate(${spin.toFixed(3)} 50 50)`);
        svg.querySelectorAll<SVGPathElement>('[data-q]').forEach((q, k) => {
          const [sx, sy] = SIGN[k];
          const dx = sx * (gap + 9 * halves), dy = sy * (gap + 9 * quarters);
          const sc = 1 - 0.1 * quarters;
          q.setAttribute('transform', `translate(${(50 + dx).toFixed(3)} ${(50 + dy).toFixed(3)}) rotate(${k * 90}) scale(${sc.toFixed(4)})`);
        });
        const core = svg.querySelector('[data-core]')!;
        core.setAttribute('r', (2 + 4 * quarters).toFixed(3));
        core.setAttribute('opacity', (quarters * 0.9).toFixed(3));
      }}
    >
      {({ color, accent }) => (
        <>
          <g data-rot="">
            {SIGN.map((_, k) => (
              <path key={k} data-q="" d={quarter} fill={k % 2 ? accent : color} fillOpacity={k % 2 ? 0.92 : 0.88} transform="translate(50 50)" />
            ))}
          </g>
          <circle data-core="" cx="50" cy="50" r="2" fill={accent} opacity={0} />
        </>
      )}
    </SvgLoader>
  );
}

export const splitCircleMeta: LoaderMeta = {
  id: 'geo-split-circle',
  name: 'Split Circle',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'A disc splits into halves, then quarters, turns a quarter as a cluster and seals back together.',
  tags: ['circle', 'split', 'quarters', 'rejoin'],
  component: SplitCircle,
};
