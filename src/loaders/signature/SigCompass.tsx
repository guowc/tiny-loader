import { SvgLoader, useUid, clamp, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, nodes } from './_utils';

const CYCLE = 2.8;
const MOVE = 2.15;
// underdamped second-order step response: starts at rest, overshoots, wobbles, settles
const A = 6.2;
const W = 13;
const step = (p: number) => {
  if (p >= 1) return 1;
  const e = Math.exp(-A * p);
  return 1 - e * (Math.cos(W * p) + (A / W) * Math.sin(W * p));
};
const vel = (p: number) => ((A * A + W * W) / W) * Math.exp(-A * p) * Math.sin(W * p);

/** A compass needle whips a full turn and settles on north with a damped wobble; north lights up. */
export function SigCompass(props: LoaderProps) {
  const glow = useUid('cp-glow');
  const halo = useUid('cp-halo');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / CYCLE);
        const c = t - k * CYCLE;
        const p = clamp(c / MOVE);
        const dir = k % 2 ? -1 : 1;
        const ang = dir * 360 * step(p);
        const v = Math.abs(vel(p)) / 6; // ~0..1
        attrs(nodes(svg, 'n')[0], { transform: `rotate(${ang.toFixed(2)} 50 50)` });
        attrs(nodes(svg, 'ng')[0], { transform: `rotate(${ang.toFixed(2)} 50 50)`, opacity: 0.35 + 0.65 * clamp(v) });
        // north marker lights as the needle settles on it
        const near = Math.cos((ang * Math.PI) / 180);
        const settle = clamp((near - 0.9) / 0.1) * clamp((p - 0.35) / 0.3);
        attrs(nodes(svg, 'north')[0], { 'fill-opacity': 0.35 + 0.65 * settle });
        attrs(nodes(svg, 'northg')[0], { opacity: settle });
        attrs(nodes(svg, 'h')[0], { opacity: 0.35 + 0.4 * clamp(v) + 0.25 * settle });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity="0.3" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle data-h="" cx="50" cy="50" r="40" fill={`url(#${halo})`} />
          <circle cx="50" cy="50" r="36" fill={color} fillOpacity="0.05" stroke={color} strokeWidth="2.6" />
          {/* cardinal ticks */}
          <g stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeOpacity="0.7">
            <line x1="50" y1="80" x2="50" y2="75" />
            <line x1="20" y1="50" x2="25" y2="50" />
            <line x1="80" y1="50" x2="75" y2="50" />
          </g>
          <path data-northg="" d="M50 10.5 L54.5 18 L45.5 18 Z" fill={accent} filter={`url(#${glow})`} />
          <path data-north="" d="M50 10.5 L54.5 18 L45.5 18 Z" fill={accent} strokeLinejoin="round" />
          {/* needle */}
          <path data-ng="" d="M50 21 L56 50 L44 50 Z" fill={accent} filter={`url(#${glow})`} />
          <g data-n="">
            <path d="M50 21 L56.5 50 L43.5 50 Z" fill={accent} strokeLinejoin="round" />
            <path d="M50 79 L56.5 50 L43.5 50 Z" fill={color} fillOpacity="0.85" strokeLinejoin="round" />
          </g>
          <circle cx="50" cy="50" r="4.6" fill={color} />
          <circle cx="50" cy="50" r="1.8" fill={accent} />
        </>
      )}
    </SvgLoader>
  );
}

export const sigCompassMeta: LoaderMeta = {
  id: 'sig-compass',
  name: 'Compass',
  category: 'signature',
  renderer: 'svg',
  dimension: '2d',
  description: 'A compass needle whips a full turn and settles on north with a damped wobble.',
  tags: ['compass', 'needle', 'spring', 'navigation'],
  component: SigCompass,
};
