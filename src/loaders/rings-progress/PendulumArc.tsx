import { SvgLoader, useUid, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { arc, q } from './_utils';

const R = 37, SW = 9, P = 1.7, AMP = 0.36;

/** An arc swings back and forth along the ring like a pendulum, stretching at the bottom and gathering at each end. */
export function PendulumArc(props: LoaderProps) {
  const glow = useUid('pend-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const ph = (TAU * t) / P;
        const c = 0.5 + AMP * Math.sin(ph); // centre, 0.5 = bottom
        const v = Math.abs(Math.cos(ph)); // speed
        const len = 0.05 + 0.2 * v * v;
        // the leading end runs slightly ahead, so the arc trails behind its motion
        const lead = 0.025 * Math.cos(ph);
        for (const el of q(svg, 'a')) arc(el, c - len / 2 + lead, len);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.8" />
            </filter>
          </defs>
          <circle cx="50" cy="50" r={R} fill="none" stroke={color} strokeOpacity={0.1} strokeWidth={SW} />
          <circle data-a="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={accent} strokeOpacity={0.8} strokeWidth={SW + 2} strokeLinecap="round" filter={`url(#${glow})`} />
          <circle data-a="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={accent} strokeWidth={SW} strokeLinecap="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const pendulumArcMeta: LoaderMeta = {
  id: 'pendulum-arc',
  name: 'Pendulum Arc',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'An arc swings along the ring like a pendulum, stretching at the bottom and gathering at each end.',
  tags: ['spinner', 'pendulum', 'gravity', 'arc'],
  component: PendulumArc,
};
