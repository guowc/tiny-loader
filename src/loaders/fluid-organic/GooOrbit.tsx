import { SvgLoader, useUid, fract, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooGlowFilter, BodyStops, attrs, qa } from './_utils';

const L = 2.7;
const N = 3;

/** Three droplets bud off a liquid core, loop out on petal paths and splash back in — metaballs made calm and bold. */
export function GooOrbit(props: LoaderProps) {
  const fid = useUid('goo-orb-f');
  const gid = useUid('goo-orb-g');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        let home = 0;
        qa(svg, '[data-s]').forEach((c, i) => {
          const p = fract(t / L + i / N);
          const out = Math.pow(Math.sin(Math.PI * p), 1.15);
          home += 1 - out;
          const a = (i / N) * TAU + TAU * p * 0.85 + t * 0.5;
          const d = 31 * out;
          attrs(c, { cx: 50 + Math.cos(a) * d, cy: 50 + Math.sin(a) * d, r: 8.2 - 1.4 * out });
        });
        // the core is fuller while droplets are home
        attrs(svg.querySelector('[data-core]'), { r: 11 + 1.6 * home });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={gid} cx="40" cy="36" r="56" gradientUnits="userSpaceOnUse">
              <BodyStops color={color} accent={accent} light={0.45} />
            </radialGradient>
            <GooGlowFilter id={fid} blur={3.2} sharp={22} shift={-9} glow={4.5} glowColor={accent} glowOpacity={0.45} bump={2.8} />
          </defs>
          <g filter={`url(#${fid})`} fill={`url(#${gid})`}>
            <circle data-core="" cx="50" cy="50" r="13" />
            {Array.from({ length: N }, (_, i) => (
              <circle key={i} data-s="" cx="50" cy="50" r="8" />
            ))}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const gooOrbitMeta: LoaderMeta = {
  id: 'fluid-goo-orbit',
  name: 'Goo Orbit',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'Three droplets bud off a liquid core, loop out on petal paths and splash back in.',
  tags: ['metaballs', 'goo', 'orbit', 'blob', 'liquid'],
  component: GooOrbit,
};
