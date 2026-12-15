import { SvgLoader, useUid, clamp, easeInOutQuint, easeOutCubic, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { arc, q, spring } from './_utils';

const R = 37, SW = 9, P = 1.7, REST = 1 / 3 - 0.07, SHORT = 0.06;

/** Three arcs shrink to dashes as they whirl a third of a turn, then spring shut into a ring. */
export function TriArcMerge(props: LoaderProps) {
  const glow = useUid('tri-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        const rot = (k + easeInOutQuint(clamp(p / 0.72))) * (2 / 3) + 0.0;
        const s = p < 0.3 ? easeOutCubic(p / 0.3) : 1 - spring((p - 0.3) / 0.55, 5, 2.4);
        const len = Math.min(1 / 3 - 0.03, REST - (REST - SHORT) * s);
        const arcs = q(svg, 'a');
        for (let i = 0; i < 3; i++) {
          const st = rot + i / 3 - len / 2;
          arc(arcs[i], st, len);
          if (i === 0) arc(q(svg, 'gl')[0], st, len);
        }
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.8" />
            </filter>
          </defs>
          <circle data-gl="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={accent} strokeOpacity={0.8} strokeWidth={SW + 2} strokeLinecap="round" filter={`url(#${glow})`} />
          {[accent, color, color].map((c, i) => (
            <circle key={i} data-a="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={c} strokeWidth={SW} strokeLinecap="round" />
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const triArcMergeMeta: LoaderMeta = {
  id: 'tri-arc-merge',
  name: 'Tri-Arc Merge',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'Three arcs shrink to dashes as they whirl, then spring shut into a ring.',
  tags: ['spinner', 'arcs', 'spring', 'snap'],
  component: TriArcMerge,
};
