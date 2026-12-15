import { SvgLoader, useUid, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooGlowFilter, attrs, qa } from './_utils';

const N = 8;
const RING = 30;
const L = 1.6;

/** A swell of liquid flows around a ring of drops, melting neighbours into a travelling gooey arc. */
export function GooSpinner(props: LoaderProps) {
  const fid = useUid('gspin-f');
  const gid = useUid('gspin-g');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        // head moves with a gentle surge (fast-slow) so it feels poured, not rotated
        const p = t / L;
        const head = TAU * (p + 0.06 * Math.sin(TAU * p));
        qa(svg, '[data-d]').forEach((c, i) => {
          const a = (i / N) * TAU - Math.PI / 2;
          let d = ((head - (a + Math.PI / 2)) % TAU + TAU) % TAU; // how far behind the head
          const near = Math.min(d, TAU - d);
          const behind = d < Math.PI ? d : 0;
          const swell = Math.exp(-near * near * 2.2) + 0.55 * Math.exp(-((behind - 0.9) ** 2) * 1.6) * (behind > 0 ? 1 : 0);
          const r = 4.4 + 4.8 * Math.min(1.15, swell);
          const pull = 2.5 * swell; // drops bulge outward as the wave passes
          attrs(c, { cx: 50 + Math.cos(a) * (RING + pull), cy: 50 + Math.sin(a) * (RING + pull), r });
        });
        attrs(svg.querySelector('[data-h]'), { cx: 50 + Math.cos(head - Math.PI / 2) * (RING + 2.5), cy: 50 + Math.sin(head - Math.PI / 2) * (RING + 2.5) });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={gid} cx="50" cy="50" r="42" gradientUnits="userSpaceOnUse">
              <stop offset="0.5" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </radialGradient>
            <GooGlowFilter id={fid} blur={2.6} sharp={22} shift={-9} glow={4} glowColor={accent} glowOpacity={0.5} />
          </defs>
          <g filter={`url(#${fid})`} fill={`url(#${gid})`}>
            {Array.from({ length: N }, (_, i) => (
              <circle key={i} data-d="" cx="50" cy="50" r="4" />
            ))}
            <circle data-h="" cx="50" cy="20" r="6.5" />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const gooSpinnerMeta: LoaderMeta = {
  id: 'fluid-goo-spinner',
  name: 'Goo Spinner',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A swell of liquid flows around a ring of drops, melting neighbours into a travelling gooey arc.',
  tags: ['spinner', 'goo', 'ring', 'liquid', 'wave'],
  component: GooSpinner,
};
