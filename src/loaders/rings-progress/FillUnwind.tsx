import { SvgLoader, useUid, clamp, easeInOutCubic, easeOutCubic, fract, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const R = 36;

/** A ring fills from the top, flashes complete, then unwinds from its start. */
export function FillUnwind(props: LoaderProps) {
  const id = useUid('fun');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / 2.8);
        const head = easeInOutCubic(clamp(p / 0.46));
        const tail = easeInOutCubic(clamp((p - 0.56) / 0.44));
        const arc = svg.querySelector('[data-arc]')!;
        const len = Math.max(0.0001, (head - tail) * 100);
        arc.setAttribute('stroke-dasharray', `${len} ${100 - len + 0.0001}`);
        arc.setAttribute('stroke-dashoffset', `${-tail * 100}`);
        arc.setAttribute('stroke-opacity', `${head - tail < 0.002 ? 0 : 1}`);
        // leading dot during fill, trailing dot during unwind
        const lead = p < 0.5 ? head : tail;
        const a = lead * TAU - Math.PI / 2;
        const dot = svg.querySelector('[data-dot]')!;
        dot.setAttribute('cx', `${50 + Math.cos(a) * R}`);
        dot.setAttribute('cy', `${50 + Math.sin(a) * R}`);
        const dv = p < 0.5 ? Math.sin(Math.PI * clamp(p / 0.46)) : Math.sin(Math.PI * clamp((p - 0.56) / 0.44));
        dot.setAttribute('opacity', `${dv}`);
        // completion pulse
        const q = clamp((p - 0.44) / 0.3);
        const halo = svg.querySelector('[data-halo]')!;
        halo.setAttribute('r', `${R + 12 * easeOutCubic(q)}`);
        halo.setAttribute('stroke-opacity', `${q > 0 && q < 1 ? 0.5 * (1 - q) : 0}`);
        const core = svg.querySelector('[data-core]')!;
        core.setAttribute('opacity', `${0.15 + 0.85 * Math.sin(Math.PI * clamp((p - 0.4) / 0.3))}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={id}>
              <stop offset="0" stopColor={accent} stopOpacity={0.45} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle data-core="" cx="50" cy="50" r="30" fill={`url(#${id})`} />
          <circle cx="50" cy="50" r={R} fill="none" stroke={color} strokeOpacity={0.1} strokeWidth="5.5" />
          <circle data-halo="" cx="50" cy="50" r={R} fill="none" stroke={accent} strokeWidth="2" strokeOpacity={0} />
          <circle data-arc="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={color} strokeWidth="5.5" strokeLinecap="round" />
          <circle data-dot="" cx="50" cy={50 - R} r="3.2" fill={accent} />
        </>
      )}
    </SvgLoader>
  );
}

export const fillUnwindMeta: LoaderMeta = {
  id: 'fill-unwind',
  name: 'Fill & Unwind',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'A ring fills from the top, pulses on completion, then unwinds from its start.',
  tags: ['progress', 'ring', 'fill', 'complete'],
  component: FillUnwind,
};
