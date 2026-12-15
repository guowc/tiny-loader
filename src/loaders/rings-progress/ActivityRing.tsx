import { SvgLoader, useUid, clamp, easeInOutCubic, fract, mix, type LoaderMeta, type LoaderProps } from '../../lib';
import { arc, attrs, q } from './_utils';

const R = 36, SW = 11, P = 2.8, OVER = 1.25;

/** A fitness-style ring that fills past full circle, its shadowed head cap riding over its own tail, then unwinds. */
export function ActivityRing(props: LoaderProps) {
  const sh = useUid('act-sh');
  const glow = useUid('act-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        const base = k * (OVER - 1); // each loop starts where the last one ended
        const head = OVER * easeInOutCubic(clamp(p / 0.52));
        const tail = OVER * easeInOutCubic(clamp((p - 0.6) / 0.4));
        const len = head - tail;
        // body: the part up to one full turn behind the head
        const bodyStart = Math.max(tail, head - 0.999);
        for (const el of q(svg, 'body')) arc(el, base + bodyStart, head - bodyStart);
        // head cap (last sliver) drawn on top with a shadow, so it reads as overlapping once past 360°
        const cap = Math.min(0.1, len);
        for (const el of q(svg, 'cap')) arc(el, base + head - cap, cap);
        attrs(q(svg, 'capsh')[0], { opacity: clamp((len - 0.85) / 0.15) * 0.85 });
        // springy pop when the ring completes
        const x = clamp((p - 0.5) / 0.24);
        const pop = 1 + 0.065 * Math.sin(2 * Math.PI * x) * Math.exp(-2.5 * x);
        attrs(q(svg, 'g')[0], { transform: `translate(50 50) scale(${pop.toFixed(4)}) translate(-50 -50)` });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={sh} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1.6" />
            </filter>
            <filter id={glow} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          <g data-g="">
            <circle cx="50" cy="50" r={R} fill="none" stroke={accent} strokeOpacity={0.16} strokeWidth={SW} />
            <circle data-body="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={accent} strokeOpacity={0.55} strokeWidth={SW} strokeLinecap="round" filter={`url(#${glow})`} />
            <circle data-body="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={accent} strokeWidth={SW} strokeLinecap="round" />
            <g data-capsh="" opacity="0">
              <circle data-cap="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-86 50 50)" fill="none" stroke="#000" strokeWidth={SW} strokeLinecap="round" filter={`url(#${sh})`} />
            </g>
            <circle data-cap="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={mix(accent, color, 0.35)} strokeWidth={SW} strokeLinecap="round" />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const activityRingMeta: LoaderMeta = {
  id: 'activity-ring',
  name: 'Activity Ring',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'A ring fills past a full turn with its shadowed cap overlapping itself, pops, then unwinds.',
  tags: ['progress', 'ring', 'fill', 'complete'],
  component: ActivityRing,
};
