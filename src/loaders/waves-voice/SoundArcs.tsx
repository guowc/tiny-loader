import { SvgLoader, useUid, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { SphereDefs, UnitSphere } from './_svg';

const P = 1.5;
const RADII = [16, 26, 36];
const SPAN = (38 * Math.PI) / 180;

const arc = (r: number, side: 1 | -1) => {
  const x0 = 50 + side * r * Math.cos(SPAN), y0 = 50 - r * Math.sin(SPAN);
  const x1 = 50 + side * r * Math.cos(SPAN), y1 = 50 + r * Math.sin(SPAN);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 ${side === 1 ? 1 : 0} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

/** A glossy speaker core sends rounded sound arcs rippling outward to both sides, ring by ring. */
export function SoundArcs(props: LoaderProps) {
  const blur = useUid('sab');
  const glow = useUid('sag');
  const sh = useUid('sas');
  const sp = useUid('sap');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / P);
        const lit = (i: number) => {
          let d = p - i * 0.17 - 0.12;
          d -= Math.round(d);
          return Math.exp(-((d / 0.12) ** 2));
        };
        svg.querySelectorAll<SVGGElement>('[data-a]').forEach((a) => {
          const i = Number(a.dataset.a);
          const l = lit(i);
          a.setAttribute('opacity', `${0.25 + 0.75 * l}`);
          a.setAttribute('transform', `translate(${(a.dataset.s === '1' ? 1 : -1) * 2.2 * l} 0)`);
        });
        svg.querySelectorAll<SVGPathElement>('[data-ag]').forEach((a) => {
          const i = Number(a.dataset.ag);
          const l = lit(i);
          a.setAttribute('stroke-opacity', `${0.75 * l}`);
          a.setAttribute('transform', `translate(${(a.dataset.s === '1' ? 1 : -1) * 2.2 * l} 0)`);
        });
        const kick = lit(-0.7);
        svg.querySelector('[data-core]')!.setAttribute('transform', `translate(50 50) scale(${(6.5 + 1.8 * kick).toFixed(3)})`);
        svg.querySelector('[data-halo]')!.setAttribute('opacity', `${0.35 + 0.6 * kick}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={blur} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
            <radialGradient id={glow}>
              <stop offset="0" stopColor={accent} stopOpacity="0.7" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            {/* arc body: lit at the top, deeper at the bottom */}
            <linearGradient id={sh} x1="0" y1="10" x2="0" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.45" stopColor={color} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
            <SphereDefs id={sp} base={accent} />
          </defs>
          <circle data-halo="" cx="50" cy="50" r="20" fill={`url(#${glow})`} />
          <g filter={`url(#${blur})`}>
            {RADII.flatMap((r, i) =>
              ([1, -1] as const).map((s) => (
                <path key={`g${i}${s}`} data-ag={i} data-s={s} d={arc(r, s)} fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round" />
              )),
            )}
          </g>
          {RADII.flatMap((r, i) =>
            ([1, -1] as const).map((s) => (
              <g key={`a${i}${s}`} data-a={i} data-s={s}>
                <path d={arc(r, s)} fill="none" stroke={`url(#${sh})`} strokeWidth="4.2" strokeLinecap="round" />
                {/* specular line along the outer edge */}
                <path d={arc(r + 0.9, s)} fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="0.9" strokeLinecap="round" />
              </g>
            )),
          )}
          <g data-core="">
            <UnitSphere id={sp} />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const soundArcsMeta: LoaderMeta = {
  id: 'sound-arcs',
  name: 'Sound Arcs',
  category: 'waves-voice',
  renderer: 'svg',
  dimension: '2d',
  description: 'A glossy speaker core sends rounded sound arcs rippling outward to both sides, ring by ring.',
  tags: ['arcs', 'speaker', 'broadcast', 'voice', 'ripple'],
  component: SoundArcs,
};
