import { SvgLoader, useUid, easeInOutCubic, clamp, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack } from './_utils';

const PERIOD = 2.8;
const R = 30;
// quarter k spans angles [k*90, k*90+90] (y down): signs of its x/y direction
const SIGN: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

/** A disc splits into halves, then quarters, whips a quarter turn with overshoot, and seals back into one. */
export function SplitCircle(props: LoaderProps) {
  const glow = useUid('sc-glow');
  const quarter = `M0 0L${R} 0A${R} ${R} 0 0 1 0 ${R}Z`;
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const cyc = t / PERIOD;
        const p = fract(cyc);
        const e = (a: number, d: number) => easeInOutCubic(clamp((p - a) / d));
        const halves = e(0.0, 0.22) * (1 - e(0.66, 0.26));
        const quarters = e(0.14, 0.22) * (1 - e(0.6, 0.26));
        const spin = (Math.floor(cyc) + easeOutBack(clamp((p - 0.32) / 0.34), 2.4)) * 90;
        const gap = 0.9;
        svg.querySelectorAll('[data-rot]').forEach((g) => g.setAttribute('transform', `rotate(${spin.toFixed(3)} 50 50)`));
        svg.querySelectorAll<SVGPathElement>('[data-q]').forEach((q, i) => {
          const k = i % 4;
          const [sx, sy] = SIGN[k];
          const dx = sx * (gap + 8 * halves), dy = sy * (gap + 8 * quarters);
          const sc = 1 - 0.12 * quarters;
          q.setAttribute('transform', `translate(${(50 + dx).toFixed(3)} ${(50 + dy).toFixed(3)}) rotate(${k * 90}) scale(${sc.toFixed(4)})`);
        });
        const core = svg.querySelector('[data-core]')!;
        core.setAttribute('r', (1.5 + 4.5 * quarters).toFixed(3));
        core.setAttribute('opacity', (quarters * 0.95).toFixed(3));
        svg.querySelector('[data-glowg]')!.setAttribute('opacity', (0.35 + 0.5 * quarters).toFixed(3));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
          </defs>
          <g data-rot="">
            <g data-glowg="" filter={`url(#${glow})`}>
              {SIGN.map((_, k) => (
                <path key={k} data-q="" d={quarter} fill={accent} fillOpacity={k % 2 ? 0.9 : 0.25} transform="translate(50 50)" />
              ))}
            </g>
            {SIGN.map((_, k) => (
              <path key={k} data-q="" d={quarter} fill={k % 2 ? accent : color} fillOpacity={k % 2 ? 0.95 : 0.9}
                stroke={k % 2 ? accent : color} strokeOpacity={k % 2 ? 0.95 : 0.9} strokeWidth="2.4" strokeLinejoin="round" transform="translate(50 50)" />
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
  description: 'A disc splits into quarters, whips a quarter turn with overshoot and seals back together.',
  tags: ['circle', 'split', 'quarters', 'rejoin'],
  component: SplitCircle,
};
