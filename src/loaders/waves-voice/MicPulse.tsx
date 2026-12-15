import { useRef } from 'react';
import { SvgLoader, useUid, clamp, noise2, fract, easeOutCubic, smoothstep, type LoaderMeta, type LoaderProps } from '../../lib';

const P = 1.5; // one halo emission
const CX = 50, CY = 42, CW = 18, CH = 30;

/** A bold mic glyph fills with live voice level while capsule-shaped halos breathe outward. */
export function MicPulse(props: LoaderProps) {
  const clip = useUid('mpc');
  const glow = useUid('mpg');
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
          r.setAttribute('stroke-width', `${3 * (1 - 0.55 * e)}`);
          r.setAttribute('opacity', `${smoothstep(0, 0.08, p) * Math.pow(1 - p, 1.2)}`);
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
          </defs>
          <circle data-glow="" cx={CX} cy={CY + 4} r="30" fill={`url(#${glow})`} />
          {[0, 1].map((i) => (
            <rect key={i} data-h="" fill="none" stroke={accent} />
          ))}
          <g clipPath={`url(#${clip})`}>
            <rect data-fill="" x={CX - CW / 2} width={CW} fill={accent} />
          </g>
          <rect x={CX - CW / 2} y={CY - CH / 2} width={CW} height={CH} rx={CW / 2} fill="none" stroke={color} strokeWidth="3" />
          <path d={`M${CX - 17} ${CY + 3} a17 17 0 0 0 34 0`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <path d={`M${CX} ${CY + 20} V${CY + 29} M${CX - 8} ${CY + 29} H${CX + 8}`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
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
  description: 'A bold mic fills with live voice level while capsule halos breathe outward.',
  tags: ['mic', 'voice', 'listening', 'halo', 'assistant'],
  component: MicPulse,
};
