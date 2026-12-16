import { useRef } from 'react';
import { SvgLoader, useUid, clamp, noise2, fract, easeOutCubic, smoothstep, type LoaderMeta, type LoaderProps } from '../../lib';

const P = 1.5; // one halo emission
const CX = 50, CY = 42, CW = 18, CH = 30;

/** A glossy glass mic fills with glowing voice level while soft capsule halos breathe outward. */
export function MicPulse(props: LoaderProps) {
  const clip = useUid('mpc');
  const glow = useUid('mpg');
  const liq = useUid('mpl');
  const body = useUid('mpb');
  const edge = useUid('mpe');
  const soft = useUid('mpf');
  const st = useRef({ h: 0.3, v: 0 });
  return (
    <SvgLoader
      {...props}
      onFrame={(t, dt, svg) => {
        const s = st.current;
        const target = 0.2 + 0.75 * clamp(0.5 + 0.9 * noise2(t * 2.2, 1.3));
        const step = Math.min(dt, 1 / 30);
        s.v += ((target - s.h) * 120 - s.v * 13) * step;
        s.h += s.v * step;
        const lv = clamp(s.h, 0.08, 1);
        const fh = lv * CH;
        const fill = svg.querySelector('[data-fill]')!;
        fill.setAttribute('y', `${CY + CH / 2 - fh}`);
        fill.setAttribute('height', `${fh}`);
        svg.querySelector('[data-men]')!.setAttribute('y', `${CY + CH / 2 - fh - 0.6}`);
        svg.querySelector('[data-glow]')!.setAttribute('opacity', `${0.35 + 0.55 * lv}`);
        svg.querySelectorAll<SVGRectElement>('[data-h]').forEach((r, i) => {
          const p = fract(t / P + i / 2);
          const e = easeOutCubic(p);
          const k = 1 + 0.75 * e;
          const ww = CW * k + 6, hh = CH * k + 6;
          r.setAttribute('x', `${CX - ww / 2}`);
          r.setAttribute('y', `${CY - hh / 2}`);
          r.setAttribute('width', `${ww}`);
          r.setAttribute('height', `${hh}`);
          r.setAttribute('rx', `${ww / 2}`);
          r.setAttribute('stroke-width', `${4.5 * (1 - 0.5 * e)}`);
          r.setAttribute('opacity', `${0.8 * smoothstep(0, 0.08, p) * Math.pow(1 - p, 1.2)}`);
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <clipPath id={clip}>
              <rect x={CX - CW / 2} y={CY - CH / 2} width={CW} height={CH} rx={CW / 2} />
            </clipPath>
            <radialGradient id={glow}>
              <stop offset="0" stopColor={accent} stopOpacity="0.6" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={liq} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={accent} />
              <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="0.45" stopColor={accent} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
            <linearGradient id={body} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={color} stopOpacity="0.1" />
              <stop offset="0.3" stopColor={color} stopOpacity="0.28" />
              <stop offset="1" stopColor={color} stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id={edge} x1="0" y1="20" x2="0" y2="75" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.5" stopColor={color} />
              <stop offset="1" stopColor={color} stopOpacity="0.7" />
            </linearGradient>
            <filter id={soft} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="1.2" />
            </filter>
          </defs>
          <circle data-glow="" cx={CX} cy={CY + 4} r="30" fill={`url(#${glow})`} />
          <g filter={`url(#${soft})`}>
            {[0, 1].map((i) => (
              <rect key={i} data-h="" fill="none" stroke={accent} />
            ))}
          </g>
          <rect x={CX - CW / 2} y={CY - CH / 2} width={CW} height={CH} rx={CW / 2} fill={`url(#${body})`} />
          <g clipPath={`url(#${clip})`}>
            <rect data-fill="" x={CX - CW / 2} width={CW} fill={`url(#${liq})`} />
            <rect data-men="" x={CX - CW / 2} width={CW} height="1.6" fill="#ffffff" opacity="0.6" />
            {/* inner shade on the right wall */}
            <rect x={CX + CW / 2 - 5} y={CY - CH / 2} width="5" height={CH} fill="#000000" opacity="0.18" />
          </g>
          {/* glass specular strip */}
          <rect x={CX - CW / 2 + 3.2} y={CY - CH / 2 + 4.5} width="2.8" height={CH * 0.42} rx="1.4" fill="#ffffff" opacity="0.6" />
          <rect x={CX - CW / 2} y={CY - CH / 2} width={CW} height={CH} rx={CW / 2} fill="none" stroke={`url(#${edge})`} strokeWidth="3.2" />
          <path d={`M${CX - 17} ${CY + 3} a17 17 0 0 0 34 0`} fill="none" stroke={`url(#${edge})`} strokeWidth="3.2" strokeLinecap="round" />
          <path d={`M${CX} ${CY + 20} V${CY + 29} M${CX - 8} ${CY + 29} H${CX + 8}`} fill="none" stroke={`url(#${edge})`} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const micPulseMeta: LoaderMeta = {
  id: 'mic-pulse',
  name: 'Mic Pulse',
  category: 'waves-voice',
  renderer: 'svg',
  dimension: '2d',
  description: 'A glossy glass mic fills with glowing voice level while soft capsule halos breathe outward.',
  tags: ['mic', 'voice', 'listening', 'halo', 'glossy'],
  component: MicPulse,
};
