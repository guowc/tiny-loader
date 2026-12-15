import { SvgLoader, useUid, clamp, easeInOutCubic, easeInOutQuint, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { arc, q } from './_utils';

const P = 1.5, MIN = 0.06, A = 0.5;
// rounded square, path starts at top-centre and runs clockwise
const D = 'M50 13 H64 A23 23 0 0 1 87 36 V64 A23 23 0 0 1 64 87 H36 A23 23 0 0 1 13 64 V36 A23 23 0 0 1 36 13 Z';

/** A stretch-and-snap stroke laps a rounded square, whipping through the corners. */
export function SquircleTrace(props: LoaderProps) {
  const glow = useUid('sq-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        const head = easeInOutQuint(clamp(p / 0.62));
        const tail = easeInOutCubic(clamp((p - 0.36) / 0.64));
        const st = (k + tail) * A;
        for (const el of q(svg, 'a')) arc(el, st, MIN + (head - tail) * A);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.8" />
            </filter>
          </defs>
          <path d={D} fill="none" stroke={color} strokeOpacity={0.1} strokeWidth="9" />
          <path data-a="" d={D} pathLength={100} fill="none" stroke={accent} strokeOpacity={0.75} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${glow})`} />
          <path data-a="" d={D} pathLength={100} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const squircleTraceMeta: LoaderMeta = {
  id: 'squircle-trace',
  name: 'Squircle Trace',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'A stretch-and-snap stroke laps a rounded square, whipping through each corner.',
  tags: ['spinner', 'squircle', 'stretch', 'app-icon'],
  component: SquircleTrace,
};
