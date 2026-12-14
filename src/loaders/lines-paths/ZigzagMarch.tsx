import { SvgLoader, useUid, type LoaderMeta, type LoaderProps } from '../../lib';

const LAMBDA = 16; // wavelength in viewBox units
const SPEED = 14; // units / s

/** A zig-zag line marches sideways while a surge of amplitude rolls through it. */
export function ZigzagMarch(props: LoaderProps) {
  const id = useUid('zz');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const shift = (t * SPEED) % LAMBDA;
        const surge = ((t * 38) % 160) - 30; // centre of the surge, travels left→right
        const build = (amp: number, ph: number) => {
          let d = '';
          for (let i = -2; i <= 100 / (LAMBDA / 2) + 2; i++) {
            const x = i * (LAMBDA / 2) - shift + ph;
            const g = Math.exp(-(((x - surge) / 16) ** 2));
            const a = (amp + 12 * g) * (i % 2 === 0 ? -1 : 1);
            d += `${d ? 'L' : 'M'}${x.toFixed(2)} ${(50 + a).toFixed(2)}`;
          }
          return d;
        };
        const main = build(5, 0);
        svg.querySelectorAll<SVGPathElement>('[data-zz]').forEach((p) => p.setAttribute('d', main));
        svg.querySelector('[data-echo]')!.setAttribute('d', build(3, LAMBDA / 4));
        svg.querySelector('[data-ants]')!.setAttribute('stroke-dashoffset', `${(-t * 40) % 100}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={`${id}-m`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.22" stopColor="#fff" stopOpacity="1" />
              <stop offset="0.78" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={`${id}-k`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <rect x="0" y="0" width="100" height="100" fill={`url(#${id}-m)`} />
            </mask>
          </defs>
          <g mask={`url(#${id}-k)`} fill="none" strokeLinejoin="round" strokeLinecap="round">
            <path data-echo="" stroke={accent} strokeOpacity={0.25} strokeWidth="2" />
            <path data-zz="" stroke={color} strokeOpacity={0.85} strokeWidth="4" />
            <path data-zz="" data-ants="" stroke={accent} strokeWidth="4.2" strokeDasharray="6 44" pathLength={100} />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const zigzagMarchMeta: LoaderMeta = {
  id: 'zigzag-march',
  name: 'Zigzag March',
  category: 'lines-paths',
  renderer: 'svg',
  dimension: '2d',
  description: 'A zig-zag line marches sideways as a surge of amplitude rolls through.',
  tags: ['zigzag', 'march', 'line', 'surge'],
  component: ZigzagMarch,
};
