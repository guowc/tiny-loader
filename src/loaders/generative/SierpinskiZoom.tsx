import { SvgLoader, useUid, fract, type LoaderMeta, type LoaderProps } from '../../lib';

type Pt = [number, number];
const V: Pt[] = [
  [50, 16.5],
  [10, 85.8],
  [90, 85.8],
];

function tris(a: Pt, b: Pt, c: Pt, d: number, out: string[]) {
  if (d === 0) {
    out.push(`M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}L${c[0].toFixed(2)} ${c[1].toFixed(2)}Z`);
    return;
  }
  const m = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const ab = m(a, b), bc = m(b, c), ca = m(c, a);
  tris(a, ab, ca, d - 1, out);
  tris(ab, b, bc, d - 1, out);
  tris(ca, bc, c, d - 1, out);
}
const build = (d: number) => {
  const o: string[] = [];
  tris(V[0], V[1], V[2], d, o);
  return o.join('');
};
const COARSE = build(4);
const FINE = build(5);
const OUTLINE = `M${V[0].join(' ')}L${V[1].join(' ')}L${V[2].join(' ')}Z`;

/** A seamless infinite zoom into a Sierpinski triangle, diving toward a different corner each cycle. */
export function SierpinskiZoom(props: LoaderProps) {
  const id = useUid('sier');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const T = 2.4;
        const p = fract(t / T);
        const corner = V[((Math.floor(t / T) % 3) + 3) % 3];
        const s = Math.pow(2, p);
        svg.querySelector('[data-z]')!.setAttribute(
          'transform',
          `translate(${corner[0]} ${corner[1]}) scale(${s}) translate(${-corner[0]} ${-corner[1]})`,
        );
        // coarse level fades out so the holes of the finer level open up gradually
        svg.querySelector('[data-c]')!.setAttribute('fill-opacity', `${1 - p}`);
        const glow = svg.querySelector('[data-glow]')!;
        glow.setAttribute('cx', `${corner[0]}`);
        glow.setAttribute('cy', `${corner[1]}`);
        glow.setAttribute('opacity', `${Math.sin(Math.PI * p) * 0.9}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <clipPath id={`${id}-c`}>
              <path d={OUTLINE} />
            </clipPath>
            <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <g data-z="">
                <path d={FINE} fill="#fff" />
                <path data-c="" d={COARSE} fill="#fff" />
              </g>
            </mask>
            <linearGradient id={`${id}-g`} x1="50" y1="16" x2="50" y2="86" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={color} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
            <radialGradient id={`${id}-r`}>
              <stop offset="0" stopColor={accent} stopOpacity={0.6} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <g clipPath={`url(#${id}-c)`}>
            <rect x="0" y="0" width="100" height="100" fill={`url(#${id}-g)`} fillOpacity={0.92} mask={`url(#${id}-m)`} />
          </g>
          <circle data-glow="" cx="50" cy="50" r="16" fill={`url(#${id}-r)`} />
        </>
      )}
    </SvgLoader>
  );
}

export const sierpinskiZoomMeta: LoaderMeta = {
  id: 'sierpinski-zoom',
  name: 'Sierpinski Zoom',
  category: 'generative',
  renderer: 'svg',
  dimension: '2d',
  description: 'A seamless infinite zoom into a Sierpinski triangle, diving to a new corner each cycle.',
  tags: ['fractal', 'sierpinski', 'zoom', 'infinite'],
  component: SierpinskiZoom,
};
