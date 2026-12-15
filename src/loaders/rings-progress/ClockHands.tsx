import { SvgLoader, useUid, clamp, easeInOutQuint, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, q, spring } from './_utils';

const P = 1.5;

/** A clock face whose minute hand whips a full turn, then the hour hand springs one notch forward. */
export function ClockHands(props: LoaderProps) {
  const glow = useUid('clock-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        const m = (k + easeInOutQuint(clamp(p / 0.7))) * 360;
        const h = (k + spring(clamp((p - 0.6) / 0.4), 6, 2.4)) * 30 + 60;
        for (const el of q(svg, 'm')) attrs(el, { transform: `rotate(${(m % 360).toFixed(2)} 50 50)` });
        attrs(q(svg, 'h')[0], { transform: `rotate(${(h % 360).toFixed(2)} 50 50)` });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
          </defs>
          <circle cx="50" cy="50" r="39" fill="none" stroke={color} strokeWidth="8" />
          <g strokeLinecap="round">
            <line data-h="" x1="50" y1="50" x2="50" y2="33" stroke={color} strokeWidth="8" />
            <line data-m="" x1="50" y1="50" x2="50" y2="22" stroke={accent} strokeOpacity={0.8} strokeWidth="9" filter={`url(#${glow})`} />
            <line data-m="" x1="50" y1="50" x2="50" y2="22" stroke={accent} strokeWidth="7" />
          </g>
          <circle cx="50" cy="50" r="5.5" fill={color} />
        </>
      )}
    </SvgLoader>
  );
}

export const clockHandsMeta: LoaderMeta = {
  id: 'clock-hands',
  name: 'Clock Hands',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'A clock whose minute hand whips a full turn, then the hour hand springs one notch on.',
  tags: ['clock', 'time', 'spring', 'hands'],
  component: ClockHands,
};
