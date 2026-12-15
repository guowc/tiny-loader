import { SvgLoader, useUid, easeInOutCubic, fract, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, q } from './_utils';

const N = 5, R = 35, P = 2.0, DELAY = 0.085;
const SIZES = [6.4, 5.8, 5.2, 4.6, 4.0];

/** Five dots chase around a circle, bunching at the top and fanning out as they accelerate. */
export function ChaseDots(props: LoaderProps) {
  const halo = useUid('chase-halo');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const dots = q(svg, 'd');
        for (let i = 0; i < N; i++) {
          const u = fract((t - i * DELAY) / P);
          const e = 0.25 * u + 0.75 * easeInOutCubic(u);
          const a = e * TAU - Math.PI / 2;
          const x = 50 + Math.cos(a) * R, y = 50 + Math.sin(a) * R;
          attrs(dots[N - 1 - i], { cx: x, cy: y }); // DOM order is reversed so the lead dot paints on top
          if (i === 0) attrs(q(svg, 'h')[0], { cx: x, cy: y });
        }
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity={0.7} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r={R} fill="none" stroke={color} strokeOpacity={0.07} strokeWidth="5" />
          <circle data-h="" r="16" fill={`url(#${halo})`} />
          {SIZES.map((s, i) => (
            <circle key={i} data-d="" r={s} fill={i === 0 ? accent : color} fillOpacity={i === 0 ? 1 : 1 - i * 0.16} />
          )).reverse()}
        </>
      )}
    </SvgLoader>
  );
}

export const chaseDotsMeta: LoaderMeta = {
  id: 'chase-dots',
  name: 'Chase Dots',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'Five dots chase around a circle, bunching up and fanning out as they accelerate.',
  tags: ['spinner', 'dots', 'chase', 'easing'],
  component: ChaseDots,
};
