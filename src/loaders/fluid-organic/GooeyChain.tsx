import { SvgLoader, useUid, easeInOutCubic, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooFilter } from './_utils';

const N = 4; // resting dots (plus one traveller)
const GAP = 17;
const X0 = 50 - (N * GAP) / 2;
const PERIOD = 1.3;

/** A gooey bead peels off the chain, arcs over and melts into the far end. */
export function GooeyChain(props: LoaderProps) {
  const id = useUid('gchain');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / PERIOD);
        const s = easeInOutCubic(p);
        const dots = svg.querySelectorAll<SVGCircleElement>('[data-d]');
        for (let k = 0; k < N; k++) {
          // resting dots slide one slot left, slightly delayed per dot
          const sk = easeInOutCubic(Math.min(1, Math.max(0, (p - k * 0.05) / 0.8)));
          const x = X0 + (k + 1 - sk) * GAP;
          dots[k].setAttribute('cx', x.toFixed(2));
          dots[k].setAttribute('cy', `${50 + Math.sin(Math.PI * sk) * 1.8}`);
        }
        const tr = dots[N];
        const x = X0 + s * N * GAP;
        const y = 50 + Math.sin(Math.PI * s) * 17 * -1;
        tr.setAttribute('cx', x.toFixed(2));
        tr.setAttribute('cy', y.toFixed(2));
        tr.setAttribute('r', `${6.3 - 1.3 * Math.sin(Math.PI * s)}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <GooFilter id={`${id}-f`} blur={2.6} />
            <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1={X0 - 8} y1="0" x2={X0 + N * GAP + 8} y2="0">
              <stop offset="0" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
          </defs>
          <g filter={`url(#${id}-f)`} fill={`url(#${id}-g)`}>
            {Array.from({ length: N + 1 }, (_, i) => (
              <circle key={i} data-d="" cx={X0 + i * GAP} cy="50" r="6" />
            ))}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const gooeyChainMeta: LoaderMeta = {
  id: 'gooey-chain',
  name: 'Gooey Chain',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A gooey bead peels off the chain, arcs over and melts into the far end.',
  tags: ['goo', 'dots', 'chain', 'liquid', 'metaball'],
  component: GooeyChain,
};
