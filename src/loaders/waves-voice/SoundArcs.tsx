import { SvgLoader, useUid, fract, type LoaderMeta, type LoaderProps } from '../../lib';

const P = 1.5;
const RADII = [15, 25, 35];
const SPAN = (38 * Math.PI) / 180;

const arc = (r: number, side: 1 | -1) => {
  const x0 = 50 + side * r * Math.cos(SPAN), y0 = 50 - r * Math.sin(SPAN);
  const x1 = 50 + side * r * Math.cos(SPAN), y1 = 50 + r * Math.sin(SPAN);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 ${side === 1 ? 1 : 0} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

/** A speaking core sends sound arcs rippling outward to both sides, ring by ring. */
export function SoundArcs(props: LoaderProps) {
  const blur = useUid('sab');
  const glow = useUid('sag');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / P);
        const lit = (i: number) => {
          // smooth wrapped pulse travelling outward
          let d = p - i * 0.17 - 0.12;
          d -= Math.round(d);
          return Math.exp(-((d / 0.12) ** 2));
        };
        svg.querySelectorAll<SVGPathElement>('[data-a]').forEach((a) => {
          const i = Number(a.dataset.a);
          const l = lit(i);
          a.setAttribute('stroke-opacity', `${0.2 + 0.8 * l}`);
          a.setAttribute('transform', `translate(${(a.dataset.s === '1' ? 1 : -1) * 2.2 * l} 0)`);
        });
        svg.querySelectorAll<SVGPathElement>('[data-ag]').forEach((a) => {
          const i = Number(a.dataset.ag);
          const l = lit(i);
          a.setAttribute('stroke-opacity', `${0.75 * l}`);
          a.setAttribute('transform', `translate(${(a.dataset.s === '1' ? 1 : -1) * 2.2 * l} 0)`);
        });
        const kick = lit(-0.7);
        svg.querySelector('[data-core]')!.setAttribute('r', `${5.5 + 2 * kick}`);
        svg.querySelector('[data-halo]')!.setAttribute('opacity', `${0.35 + 0.6 * kick}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={blur} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
            <radialGradient id={glow}>
              <stop offset="0" stopColor={accent} stopOpacity="0.7" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle data-halo="" cx="50" cy="50" r="18" fill={`url(#${glow})`} />
          <g filter={`url(#${blur})`}>
            {RADII.flatMap((r, i) =>
              ([1, -1] as const).map((s) => (
                <path key={`g${i}${s}`} data-ag={i} data-s={s} d={arc(r, s)} fill="none" stroke={accent} strokeWidth="6" strokeLinecap="round" />
              )),
            )}
          </g>
          {RADII.flatMap((r, i) =>
            ([1, -1] as const).map((s) => (
              <path key={`a${i}${s}`} data-a={i} data-s={s} d={arc(r, s)} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
            )),
          )}
          <circle data-core="" cx="50" cy="50" fill={color} />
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
  description: 'A speaking core sends sound arcs rippling outward to both sides, ring by ring.',
  tags: ['arcs', 'speaker', 'broadcast', 'voice', 'ripple'],
  component: SoundArcs,
};
