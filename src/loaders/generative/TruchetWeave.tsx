import { SvgLoader, useUid, clamp, rng, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack } from './_utils';

const G = 4;
const S = 78 / G;
const r = rng(21);
const TILES = Array.from({ length: G * G }, (_, i) => {
  const gx = i % G, gy = Math.floor(i / G);
  return { cx: 11 + S * (gx + 0.5), cy: 11 + S * (gy + 0.5), base: r() < 0.5 ? 0 : 90, delay: (gx + gy) * 0.11 };
});
const h = S / 2;
const ARCS = `M${-h} 0A${h} ${h} 0 0 0 0 ${-h}M${h} 0A${h} ${h} 0 0 0 0 ${h}`;
const T = 2.4;
const TURN = 0.55; // fraction of the cycle spent turning

/** A 4×4 Truchet weave: a diagonal wave sweeps the grid, each tile snapping a springy quarter turn. */
export function TruchetWeave(props: LoaderProps) {
  const id = useUid('tru');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const gs = svg.querySelectorAll('[data-t]');
        const hs = svg.querySelectorAll('[data-h]');
        const gl = svg.querySelectorAll('[data-g]');
        TILES.forEach((tile, i) => {
          const local = t / T - tile.delay;
          const n = Math.floor(local);
          const x = clamp((local - n) / TURN);
          const k = easeOutBack(x, 2.2);
          const rot = tile.base + 90 * (n + k);
          const tr = `translate(${tile.cx.toFixed(2)} ${tile.cy.toFixed(2)}) rotate(${rot.toFixed(2)})`;
          const hi = Math.sin(Math.PI * Math.min(1, x * 1.2));
          gs[i].setAttribute('transform', tr);
          hs[i].setAttribute('transform', tr);
          gl[i].setAttribute('transform', tr);
          hs[i].setAttribute('stroke-opacity', hi.toFixed(3));
          gl[i].setAttribute('stroke-opacity', (0.28 * hi).toFixed(3));
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={`${id}-g`} cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={accent} stopOpacity={0.22} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="50" fill={`url(#${id}-g)`} />
          <g fill="none" strokeLinecap="round">
            {TILES.map((_, i) => (
              <path key={`g${i}`} data-g="" d={ARCS} stroke={accent} strokeOpacity={0} strokeWidth="8" />
            ))}
            {TILES.map((_, i) => (
              <path key={`b${i}`} data-t="" d={ARCS} stroke={color} strokeOpacity={0.88} strokeWidth="3.4" />
            ))}
            {TILES.map((_, i) => (
              <path key={`h${i}`} data-h="" d={ARCS} stroke={accent} strokeOpacity={0} strokeWidth="3.4" />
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
  description: 'A diagonal wave sweeps a 4×4 Truchet weave, each tile snapping a springy quarter turn.',
  tags: ['truchet', 'tiles', 'maze', 'pattern'],
  component: TruchetWeave,
};
