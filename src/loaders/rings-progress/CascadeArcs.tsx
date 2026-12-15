import { SvgLoader, useUid, easeInOutQuint, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { arc, q } from './_utils';

const RADII = [38, 26, 14], SW = 7.5, P = 1.5, DELAY = 0.11;

/** Three concentric arcs whip through eased half turns one after another, stretching with speed. */
export function CascadeArcs(props: LoaderProps) {
  const glow = useUid('casc-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const arcs = q(svg, 'a');
        for (let i = 0; i < 3; i++) {
          const tt = t - i * DELAY;
          const k = Math.floor(tt / P), e = easeInOutQuint(fract(tt / P));
          const len = 0.17 + 0.2 * Math.sin(Math.PI * e);
          const st = (k + e) * 0.5 - len / 2 + 0.125;
          arc(arcs[i], st, len);
          if (i === 2) arc(q(svg, 'gl')[0], st, len);
        }
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
          </defs>
          {RADII.map((r) => (
            <circle key={r} cx="50" cy="50" r={r} fill="none" stroke={color} strokeOpacity={0.07} strokeWidth={SW} />
          ))}
          <circle data-gl="" cx="50" cy="50" r={RADII[2]} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={accent} strokeOpacity={0.9} strokeWidth={SW + 2} strokeLinecap="round" filter={`url(#${glow})`} />
          {RADII.map((r, i) => (
            <circle key={i} data-a="" cx="50" cy="50" r={r} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={i === 2 ? accent : color} strokeOpacity={i === 1 ? 0.75 : 1} strokeWidth={SW} strokeLinecap="round" />
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const cascadeArcsMeta: LoaderMeta = {
  id: 'cascade-arcs',
  name: 'Cascade Arcs',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'Three concentric arcs whip through eased half turns in a cascade, stretching with speed.',
  tags: ['spinner', 'concentric', 'stagger', 'arc'],
  component: CascadeArcs,
};
