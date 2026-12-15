import { SvgLoader, useUid, clamp, easeInOutCubic, easeInOutQuint, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { arc, q } from './_utils';

const R = 38, SW = 9, P = 1.45, MIN = 0.05, A = 0.68;

/** The classic stretch-and-snap arc: head races ahead, tail snaps after it, all while turning. */
export function GradientArc(props: LoaderProps) {
  const glow = useUid('garc-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        const head = easeInOutQuint(clamp(p / 0.6));
        const tail = easeInOutCubic(clamp((p - 0.38) / 0.62));
        const start = (k + tail) * A + t * 0.32;
        const len = MIN + (head - tail) * A;
        for (const el of q(svg, 'a')) arc(el, start, len);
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
          <circle data-a="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={accent} strokeOpacity={0.7} strokeWidth={SW + 2} strokeLinecap="round" filter={`url(#${glow})`} />
          <circle data-a="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={color} strokeWidth={SW} strokeLinecap="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const gradientArcMeta: LoaderMeta = {
  id: 'gradient-arc',
  name: 'Gradient Arc',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'The classic arc that stretches out and snaps back while it turns, over a soft glow.',
  tags: ['spinner', 'arc', 'stretch', 'classic'],
  component: GradientArc,
};
