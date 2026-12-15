import { SvgLoader, useUid, clamp, easeInOutSine, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { arc, attrs, q } from './_utils';

const R = 33, SW = 8, P = 1.6, GAP = 0.13, WIN = 0.14, HOP = 15;

/** A ring with a travelling notch; the dot riding on top hops over the gap as it passes underneath. */
export function HopRing(props: LoaderProps) {
  const halo = useUid('hop-halo');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        // gap centre: slow at the bottom, fastest as it passes under the dot at the top
        const g = k + 0.5 + easeInOutSine(p);
        arc(q(svg, 'ring')[0], g + GAP / 2, 1 - GAP);
        // signed distance of the gap from the top (turns)
        const d = fract(g + 0.5) - 0.5;
        const u = clamp((d + WIN) / (2 * WIN));
        const air = u > 0 && u < 1;
        const y = 50 - R - HOP * 4 * u * (1 - u);
        // squash on take-off/landing, stretch in the air
        const uu = (d + WIN) / (2 * WIN);
        const land = Math.max(Math.exp(-Math.pow(uu / 0.09, 2)), Math.exp(-Math.pow((1 - uu) / 0.09, 2)));
        const sx = air ? 1 - 0.08 * Math.sin(Math.PI * u) + 0.18 * land : 1 + 0.18 * land;
        const sy = air ? 1 + 0.1 * Math.sin(Math.PI * u) - 0.2 * land : 1 - 0.2 * land;
        attrs(q(svg, 'dot')[0], { transform: `translate(50 ${(y + 6.2 * (1 - sy)).toFixed(3)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})` });
        attrs(q(svg, 'halo')[0], { cy: y, opacity: 0.55 + 0.45 * Math.sin(Math.PI * u) });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity={0.7} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle data-ring="" cx="50" cy="56" r={R} pathLength={100} transform="rotate(-90 50 56)" fill="none" stroke={color} strokeWidth={SW} strokeLinecap="round" />
          <circle data-halo="" cx="50" cy={50 - R} r="15" fill={`url(#${halo})`} transform="translate(0 6)" />
          <g transform="translate(0 6)">
            <g data-dot="">
              <circle r="6.2" fill={accent} />
            </g>
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const hopRingMeta: LoaderMeta = {
  id: 'hop-ring',
  name: 'Hop Ring',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'A notch travels around a ring and the dot riding on top hops over it with a squash and stretch.',
  tags: ['spinner', 'ring', 'bounce', 'character'],
  component: HopRing,
};
