import { SvgLoader, useUid, clamp, easeInOutCubic, rng, type LoaderMeta, type LoaderProps } from '../../lib';

const G = 5;
const S = 80 / G;
const r = rng(21);
const TILES = Array.from({ length: G * G }, (_, i) => {
  const gx = i % G, gy = Math.floor(i / G);
  const cx = 10 + S * (gx + 0.5), cy = 10 + S * (gy + 0.5);
  const dist = Math.hypot(gx - (G - 1) / 2, gy - (G - 1) / 2);
  return { cx, cy, base: r() < 0.5 ? 0 : 90, delay: dist * 0.16 + r() * 0.05 };
});
const h = S / 2;
const ARCS = `M${-h} 0A${h} ${h} 0 0 0 0 ${-h}M${h} 0A${h} ${h} 0 0 0 0 ${h}`;
const T = 2.6;

/** Truchet tiles flip in a ripple from the centre, re-weaving the maze of curves each cycle. */
export function TruchetWeave(props: LoaderProps) {
  const id = useUid('tru');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const gs = svg.querySelectorAll('[data-t]');
        const hs = svg.querySelectorAll('[data-h]');
        TILES.forEach((tile, i) => {
          const local = t / T - tile.delay;
          const n = Math.floor(local);
          const k = easeInOutCubic(clamp((local - n) / 0.38));
          const rot = tile.base + 90 * (n + k);
          const tr = `translate(${tile.cx} ${tile.cy}) rotate(${rot.toFixed(2)})`;
          gs[i].setAttribute('transform', tr);
          hs[i].setAttribute('transform', tr);
          hs[i].setAttribute('stroke-opacity', Math.sin(Math.PI * k).toFixed(3));
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={`${id}-f`} cx="50" cy="50" r="46" gradientUnits="userSpaceOnUse">
              <stop offset="0.6" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity={0} />
            </radialGradient>
            <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <rect x="0" y="0" width="100" height="100" fill={`url(#${id}-f)`} />
            </mask>
          </defs>
          <g mask={`url(#${id}-m)`} fill="none" strokeWidth="2.6" strokeLinecap="round">
            {TILES.map((_, i) => (
              <path key={`b${i}`} data-t="" d={ARCS} stroke={color} strokeOpacity={0.85} />
            ))}
            {TILES.map((_, i) => (
              <path key={`h${i}`} data-h="" d={ARCS} stroke={accent} strokeOpacity={0} />
            ))}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const truchetWeaveMeta: LoaderMeta = {
  id: 'truchet-weave',
  name: 'Truchet Weave',
  category: 'generative',
  renderer: 'svg',
  dimension: '2d',
  description: 'Truchet tiles flip in a ripple from the centre, re-weaving a maze of curves.',
  tags: ['truchet', 'tiles', 'maze', 'pattern'],
  component: TruchetWeave,
};
