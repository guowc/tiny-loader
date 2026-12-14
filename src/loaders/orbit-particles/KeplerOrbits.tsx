import { SvgLoader, useUid, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const BASE = 1.6;
// a: semi-major, e: eccentricity, w: orientation, k: period multiple (1,2,4 → loops every 4·BASE)
const ORB = [
  { a: 17, e: 0.5, w: 0.4, k: 1, r: 2.6, acc: true },
  { a: 27, e: 0.38, w: 2.6, k: 2, r: 3.2, acc: false },
  { a: 36, e: 0.2, w: 4.6, k: 4, r: 2.4, acc: false },
];
const TRAIL = 14;

function pos(o: (typeof ORB)[number], M: number): [number, number] {
  let E = M;
  for (let i = 0; i < 6; i++) E -= (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E));
  const b = o.a * Math.sqrt(1 - o.e * o.e);
  const x = o.a * (Math.cos(E) - o.e), y = b * Math.sin(E); // focus at origin
  const c = Math.cos(o.w), s = Math.sin(o.w);
  return [50 + x * c - y * s, 50 + x * s + y * c];
}

/** Planets on eccentric Kepler orbits whip around the sun at perihelion and drift slowly at the far end. */
export function KeplerOrbits(props: LoaderProps) {
  const sun = useUid('kep');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        ORB.forEach((o, i) => {
          const M = (TAU * t) / (BASE * o.k);
          const [x, y] = pos(o, M);
          const pl = svg.querySelector(`[data-p="${i}"]`)!;
          pl.setAttribute('transform', `translate(${x} ${y})`);
          let d = '';
          for (let k = TRAIL; k >= 0; k--) {
            const [px, py] = pos(o, M - k * 0.07);
            d += `${k === TRAIL ? 'M' : 'L'}${px.toFixed(2)} ${py.toFixed(2)}`;
          }
          svg.querySelector(`[data-t="${i}"]`)!.setAttribute('d', d);
        });
        svg.querySelector('[data-sun]')!.setAttribute('r', `${15 + Math.sin(t * 2.4) * 1.2}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={sun}>
              <stop offset="0" stopColor={accent} stopOpacity="0.75" />
              <stop offset="0.4" stopColor={accent} stopOpacity="0.2" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          {ORB.map((o, i) => {
            const b = o.a * Math.sqrt(1 - o.e * o.e);
            const deg = (o.w * 180) / Math.PI;
            return (
              <ellipse key={i} cx={50 - o.a * o.e} cy="50" rx={o.a} ry={b} transform={`rotate(${deg} 50 50)`} fill="none" stroke={color} strokeOpacity="0.09" strokeWidth="0.8" />
            );
          })}
          <circle data-sun="" cx="50" cy="50" r="15" fill={`url(#${sun})`} />
          <circle cx="50" cy="50" r="4.6" fill={color} />
          {ORB.map((o, i) => (
            <path key={i} data-t={i} fill="none" stroke={o.acc ? accent : color} strokeOpacity={0.45} strokeWidth={o.r * 0.9} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {ORB.map((o, i) => (
            <g key={i} data-p={i}>
              <circle r={o.r * 2.2} fill={o.acc ? accent : color} fillOpacity="0.15" />
              <circle r={o.r} fill={o.acc ? accent : color} />
            </g>
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const keplerOrbitsMeta: LoaderMeta = {
  id: 'kepler-orbits',
  name: 'Kepler Orbits',
  category: 'orbit-particles',
  renderer: 'svg',
  dimension: '2d',
  description: 'Planets on eccentric orbits slingshot past the sun and drift at aphelion.',
  tags: ['planets', 'orbit', 'kepler', 'gravity', 'space'],
  component: KeplerOrbits,
};
