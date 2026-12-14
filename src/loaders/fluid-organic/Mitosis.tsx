import { SvgLoader, useUid, easeInOutCubic, clamp, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooFilter } from './_utils';

const PERIOD = 3.2;

/** separation 0..1 over a cycle: hold, divide, hold apart, rejoin. */
const sepAt = (p: number, a = 0.08, b = 0.68) =>
  p < 0.5 ? easeInOutCubic(clamp((p - a) / (0.5 - a))) : 1 - easeInOutCubic(clamp((p - b) / (1 - b)));

/** A cell pinches into two daughters, then they rejoin and divide on a new axis. */
export function Mitosis(props: LoaderProps) {
  const id = useUid('mito');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const cyc = Math.floor(t / PERIOD);
        const p = fract(t / PERIOD);
        const s = sepAt(p);
        const sn = sepAt(p, 0.02, 0.74); // nuclei split first and rejoin last
        const ang = cyc * 90 + 20 + 30 * s; // the pair twists a little as it divides
        const r = 21 - 6.5 * s;
        const d = 18.5 * s;
        const set = (sel: string, off: number, rad: number) =>
          svg.querySelectorAll<SVGCircleElement>(sel).forEach((c, i) => {
            c.setAttribute('cx', `${50 + (i % 2 ? off : -off)}`);
            c.setAttribute('r', `${rad}`);
          });
        set('[data-m]', d, r);
        set('[data-h]', d, r + 3.2);
        set('[data-n]', 19 * sn, 5.2 - 1 * sn);
        svg.querySelector('[data-rot]')!.setAttribute('transform', `rotate(${ang} 50 50)`);
        // spindle glow only while dividing
        svg.querySelector('[data-sp]')!.setAttribute('opacity', `${Math.sin(Math.PI * s) * 0.8}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <GooFilter id={`${id}-f`} blur={3.2} />
            <radialGradient id={`${id}-m`} gradientUnits="userSpaceOnUse" cx="50" cy="44" r="36">
              <stop offset="0" stopColor={color} stopOpacity="0.9" />
              <stop offset="0.45" stopColor={accent} stopOpacity="0.8" />
              <stop offset="1" stopColor={accent} stopOpacity="1" />
            </radialGradient>
          </defs>
          <g data-rot="">
            <g filter={`url(#${id}-f)`} fill={accent} opacity={0.22}>
              <circle data-h="" cy="50" />
              <circle data-h="" cy="50" />
            </g>
            <g filter={`url(#${id}-f)`} fill={`url(#${id}-m)`}>
              <circle data-m="" cy="50" />
              <circle data-m="" cy="50" />
            </g>
            <line data-sp="" x1="34" y1="50" x2="66" y2="50" stroke={color} strokeWidth="1" strokeDasharray="1.5 2.5" strokeLinecap="round" />
            <g filter={`url(#${id}-f)`} fill="#fff" fillOpacity={0.9}>
              <circle data-n="" cy="50" />
              <circle data-n="" cy="50" />
            </g>
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const mitosisMeta: LoaderMeta = {
  id: 'mitosis',
  name: 'Mitosis',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A cell pinches into two daughters, rejoins and divides again on a new axis.',
  tags: ['cell', 'division', 'goo', 'biology', 'organic'],
  component: Mitosis,
};
