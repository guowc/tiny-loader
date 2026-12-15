import { SvgLoader, useUid, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack, win, nodes, attrs } from './_utils';

const BEAT = 0.9;
const S = 46;

/** Two squares leapfrog in 45° snaps, opening into an eight-point star and closing back into one. */
export function Octagram(props: LoaderProps) {
  const glow = useUid('oct-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const b = t / BEAT;
        const k = Math.floor(b);
        const p = fract(b);
        const e = easeOutBack(win(p, 0.12, 0.62), 2.6);
        // beat k: square (k%2) advances 45°. each square has advanced ceil/floor(k/2) times
        const mover = k % 2;
        const steps = [Math.ceil(k / 2), Math.floor(k / 2)];
        const rotA = (steps[0] + (mover === 0 ? e : 0)) * 45;
        const rotB = (steps[1] + (mover === 1 ? e : 0)) * 45;
        // star-ness: 0 when aligned, 1 when 45° apart
        const diff = Math.abs(((rotA - rotB) % 90 + 90) % 90);
        const star = Math.min(diff, 90 - diff) / 45;
        const sqs = nodes(svg, 'q');
        attrs(sqs[0], { transform: `rotate(${rotA.toFixed(3)} 50 50)` });
        attrs(sqs[1], { transform: `rotate(${rotB.toFixed(3)} 50 50)` });
        const gl = nodes(svg, 'g');
        attrs(gl[0], { transform: `rotate(${rotA.toFixed(3)} 50 50)`, opacity: 0.25 + 0.55 * star });
        attrs(gl[1], { transform: `rotate(${rotB.toFixed(3)} 50 50)`, opacity: 0.25 + 0.55 * star });
        attrs(nodes(svg, 'dot')[0], { r: 3 + 4 * star, opacity: 0.4 + 0.6 * star });
      }}
    >
      {({ color, accent }) => {
        const x = 50 - S / 2;
        return (
          <>
            <defs>
              <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3.5" />
              </filter>
            </defs>
            <g filter={`url(#${glow})`}>
              <rect data-g="" x={x} y={x} width={S} height={S} rx="3" fill="none" stroke={accent} strokeWidth="6" />
              <rect data-g="" x={x} y={x} width={S} height={S} rx="3" fill="none" stroke={accent} strokeWidth="6" />
            </g>
            <rect data-q="" x={x} y={x} width={S} height={S} rx="3" fill={color} fillOpacity="0.05" stroke={color} strokeWidth="3" strokeLinejoin="round" />
            <rect data-q="" x={x} y={x} width={S} height={S} rx="3" fill={accent} fillOpacity="0.06" stroke={accent} strokeWidth="3" strokeLinejoin="round" />
            <circle data-dot="" cx="50" cy="50" r="4" fill={accent} />
          </>
        );
      }}
    </SvgLoader>
  );
}

export const octagramMeta: LoaderMeta = {
  id: 'geo-octagram',
  name: 'Octagram',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'Two squares leapfrog in springy 45° snaps, opening into an eight-point star and closing again.',
  tags: ['octagram', 'squares', 'star', 'leapfrog'],
  component: Octagram,
};
