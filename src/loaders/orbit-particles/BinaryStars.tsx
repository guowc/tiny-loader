import { SvgLoader, useUid, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const P = 2.8;
const LAYERS = 6;
const RA = 13, RB = 27; // orbit radii (mass ratio ~2:1)

/** Two stars of unequal mass waltz around a shared barycenter, each leaving a fading arc. */
export function BinaryStars(props: LoaderProps) {
  const gA = useUid('bsa');
  const gB = useUid('bsb');
  const CA = TAU * RA, CB = TAU * RB;
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        // gentle non-uniform angular speed: slightly elliptical feel
        const u = t / P;
        const a = TAU * u + 0.18 * Math.sin(TAU * u * 2);
        const deg = (a * 180) / Math.PI;
        const ax = 50 + Math.cos(a) * RA, ay = 50 + Math.sin(a) * RA;
        const bx = 50 - Math.cos(a) * RB, by = 50 - Math.sin(a) * RB;
        const set = (sel: string, x: number, y: number) => {
          svg.querySelectorAll<SVGCircleElement>(sel).forEach((n) => { n.setAttribute('cx', `${x}`); n.setAttribute('cy', `${y}`); });
        };
        set('[data-a]', ax, ay);
        set('[data-b]', bx, by);
        // trails: stacked dashes ending at the star, rotated with it
        svg.querySelectorAll<SVGCircleElement>('[data-ta]').forEach((n, i) => {
          const L = (CA * 0.42 * (LAYERS - i)) / LAYERS;
          n.setAttribute('stroke-dasharray', `${L} ${CA}`);
          n.setAttribute('transform', `rotate(${deg - (L / CA) * 360} 50 50)`);
        });
        svg.querySelectorAll<SVGCircleElement>('[data-tb]').forEach((n, i) => {
          const L = (CB * 0.3 * (LAYERS - i)) / LAYERS;
          n.setAttribute('stroke-dasharray', `${L} ${CB}`);
          n.setAttribute('transform', `rotate(${deg + 180 - (L / CB) * 360} 50 50)`);
        });
        const pulse = 1 + 0.06 * Math.sin(t * 5);
        svg.querySelector('[data-ha]')!.setAttribute('r', `${13 * pulse}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={gA}>
              <stop offset="0" stopColor={color} stopOpacity="0.55" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </radialGradient>
            <radialGradient id={gB}>
              <stop offset="0" stopColor={accent} stopOpacity="0.7" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r={RA} fill="none" stroke={color} strokeOpacity="0.06" strokeWidth="1" />
          <circle cx="50" cy="50" r={RB} fill="none" stroke={color} strokeOpacity="0.06" strokeWidth="1" />
          <circle cx="50" cy="50" r="1.2" fill={color} fillOpacity="0.35" />
          {Array.from({ length: LAYERS }, (_, i) => (
            <circle key={`a${i}`} data-ta="" cx="50" cy="50" r={RA} fill="none" stroke={color} strokeOpacity={0.12} strokeWidth={4.5} strokeLinecap="round" />
          ))}
          {Array.from({ length: LAYERS }, (_, i) => (
            <circle key={`b${i}`} data-tb="" cx="50" cy="50" r={RB} fill="none" stroke={accent} strokeOpacity={0.14} strokeWidth={3} strokeLinecap="round" />
          ))}
          <circle data-a="" data-ha="" r="13" fill={`url(#${gA})`} />
          <circle data-b="" r="10" fill={`url(#${gB})`} />
          <circle data-a="" r="5.2" fill={color} />
          <circle data-b="" r="3.4" fill={color} />
        </>
      )}
    </SvgLoader>
  );
}

export const binaryStarsMeta: LoaderMeta = {
  id: 'binary-stars',
  name: 'Binary Stars',
  category: 'orbit-particles',
  renderer: 'svg',
  dimension: '2d',
  description: 'Two unequal stars waltz around a shared barycenter, leaving fading arcs.',
  tags: ['binary', 'stars', 'orbit', 'trail'],
  component: BinaryStars,
};
