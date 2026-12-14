import { SvgLoader, useUid, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 160;
const TRAIL = 34;
const A = 30;

/** An oscilloscope trace: a 3:2 Lissajous figure slowly rolls through phase while a bright beam sweeps it. */
export function LissajousScope(props: LoaderProps) {
  const blur = useUid('lsb');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const d = t * 0.7; // phase drift — figure appears to rotate in depth
        const pt = (s: number) => [50 + A * Math.sin(3 * s + d), 50 + A * Math.sin(2 * s)];
        let path = '';
        for (let i = 0; i <= N; i++) {
          const [x, y] = pt((i / N) * TAU);
          path += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
        }
        svg.querySelectorAll('[data-f]').forEach((n) => n.setAttribute('d', path + 'Z'));
        const beam = t * 2.2;
        let tr = '';
        for (let k = TRAIL; k >= 0; k--) {
          const [x, y] = pt(beam - k * 0.03);
          tr += `${k === TRAIL ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
        }
        svg.querySelectorAll('[data-tr]').forEach((n) => n.setAttribute('d', tr));
        const [bx, by] = pt(beam);
        svg.querySelectorAll('[data-dot]').forEach((n) => { n.setAttribute('cx', `${bx}`); n.setAttribute('cy', `${by}`); });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={blur} filterUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="110">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>
          <circle cx="50" cy="50" r="45" fill="none" stroke={color} strokeOpacity="0.08" strokeWidth="1" />
          <path d="M14 50H86M50 14V86" stroke={color} strokeOpacity="0.06" strokeWidth="0.8" />
          <path data-f="" fill="none" stroke={accent} strokeOpacity="0.35" strokeWidth="4" filter={`url(#${blur})`} />
          <path data-f="" fill="none" stroke={color} strokeOpacity="0.3" strokeWidth="1" strokeLinejoin="round" />
          <path data-tr="" fill="none" stroke={accent} strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${blur})`} />
          <path data-tr="" fill="none" stroke={color} strokeOpacity="0.95" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle data-dot="" r="6" fill={accent} fillOpacity="0.45" filter={`url(#${blur})`} />
          <circle data-dot="" r="2.6" fill={color} />
        </>
      )}
    </SvgLoader>
  );
}

export const lissajousScopeMeta: LoaderMeta = {
  id: 'lissajous-scope',
  name: 'Lissajous Scope',
  category: 'waves-voice',
  renderer: 'svg',
  dimension: '2d',
  description: 'An oscilloscope Lissajous figure rolls through phase as a bright beam sweeps it.',
  tags: ['oscilloscope', 'lissajous', 'signal', 'beam', 'glow'],
  component: LissajousScope,
};
