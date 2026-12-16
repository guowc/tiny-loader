import { SvgLoader, useUid, clamp, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, nodes } from './_utils';
import { MatDefs, url, useMat } from './_mat';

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
  const m = useMat('cp');
  const well = useUid('cp-well');
  const face = useUid('cp-face');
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
            <MatDefs m={m} drop={2.4} />
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity="0.3" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={well} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0.7" />
              <stop offset="0.35" stopColor="#000" stopOpacity="0" />
              <stop offset="0.9" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.12" />
            </linearGradient>
            <radialGradient id={face} cx="0.5" cy="0.55" r="0.55">
              <stop offset="0" stopColor={accent} stopOpacity="0.2" />
              <stop offset="1" stopColor={accent} stopOpacity="0.02" />
            </radialGradient>
          </defs>
          <circle data-h="" cx="50" cy="50" r="44" fill={`url(#${halo})`} />
          {/* metal bezel */}
          <circle cx="50" cy="50" r="39" fill={color} filter={url(m.drop)} />
          <circle cx="50" cy="50" r="39" fill={url(m.shade)} />
          <circle cx="50" cy="50" r="38.4" fill="none" stroke={url(m.rim)} strokeWidth="1.2" />
          {/* recessed dial */}
          <circle cx="50" cy="50" r="32.5" fill="#0b0b12" />
          <circle cx="50" cy="50" r="32.5" fill={`url(#${face})`} />
          <circle cx="50" cy="50" r="32.5" fill={`url(#${well})`} />
          <circle cx="50" cy="50" r="32.5" fill="none" stroke="#000" strokeOpacity="0.45" strokeWidth="1.2" />
          {/* cardinal ticks */}
          <g stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeOpacity="0.55">
            <line x1="50" y1="80" x2="50" y2="76" />
            <line x1="20" y1="50" x2="24" y2="50" />
            <line x1="80" y1="50" x2="76" y2="50" />
          </g>
          {/* north jewel set into the bezel */}
          <path data-northg="" d="M50 11.5 L54.6 17.6 L45.4 17.6 Z" fill={accent} filter={`url(#${glow})`} />
          <path data-north="" d="M50 11.5 L54.6 17.6 L45.4 17.6 Z" fill={accent} strokeLinejoin="round" />
          <path d="M50 11.5 L54.6 17.6 L45.4 17.6 Z" fill={url(m.shade)} />
          {/* needle: two-facet halves, floating over the dial with its own shadow */}
          <path data-ng="" d="M50 21 L56 50 L44 50 Z" fill={accent} filter={`url(#${glow})`} />
          <g filter={url(m.drop)}>
            <g data-n="">
              <path d="M50 21 L43.5 50 L50 50 Z" fill={accent} />
              <path d="M50 21 L43.5 50 L50 50 Z" fill="#fff" fillOpacity="0.28" />
              <path d="M50 21 L56.5 50 L50 50 Z" fill={accent} />
              <path d="M50 21 L56.5 50 L50 50 Z" fill="#000" fillOpacity="0.22" />
              <path d="M50 79 L43.5 50 L50 50 Z" fill={color} />
              <path d="M50 79 L56.5 50 L50 50 Z" fill={color} />
              <path d="M50 79 L56.5 50 L50 50 Z" fill="#000" fillOpacity="0.32" />
            </g>
          </g>
          <circle cx="50" cy="50" r="4.8" fill={color} />
          <circle cx="50" cy="50" r="4.8" fill={url(m.sphere)} />
          <ellipse cx="48.6" cy="48.4" rx="1.6" ry="1.1" fill={url(m.hl)} />
          {/* glass dome reflection */}
          <path d="M26 40 A26 26 0 0 1 44 22.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.6" strokeLinecap="round" filter={url(m.soft)} />
          <path d="M22 50 A28 28 0 0 1 50 22 L50 30 A20 20 0 0 0 30 50 Z" fill="#fff" fillOpacity="0.05" />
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
