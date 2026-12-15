import { SvgLoader, useUid, clamp, easeInOutCubic, fract, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { arc, q, spring } from './_utils';

const R = 36, SW = 10, P = 0.8, BASE = 0.2;

/** A quarter arc clicks forward a notch per beat: the head springs past, the tail snaps after it. */
export function RatchetArc(props: LoaderProps) {
  const glow = useUid('ratchet-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        const head = spring(clamp(p / 0.85), 6, 2.2);
        const tail = easeInOutCubic(clamp((p - 0.12) / 0.6));
        const st = (k + tail) * 0.25 - BASE / 2 + 0.25;
        const len = BASE + (head - tail) * 0.25;
        for (const el of q(svg, 'a')) arc(el, st, len);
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
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={50 + Math.cos((i * TAU) / 4 + Math.PI / 4) * R} cy={50 + Math.sin((i * TAU) / 4 + Math.PI / 4) * R} r="2" fill={color} fillOpacity={0.35} />
          ))}
          <circle data-a="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={accent} strokeOpacity={0.75} strokeWidth={SW + 2} strokeLinecap="round" filter={`url(#${glow})`} />
          <circle data-a="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={color} strokeWidth={SW} strokeLinecap="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const ratchetArcMeta: LoaderMeta = {
  id: 'ratchet-arc',
  name: 'Ratchet Arc',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'A quarter arc clicks forward a notch per beat, its head springing past and tail snapping after.',
  tags: ['spinner', 'arc', 'spring', 'step'],
  component: RatchetArc,
};
