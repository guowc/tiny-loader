import { SvgLoader, useUid, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { qa } from './_utils';

const DX = [34, 50, 66];
const BASE = 64;
const R = 5.4;

/** Three droplets rise out of a liquid bar, stretch, round off and splash back in — a gooey ellipsis. */
export function LiquidEllipsis(props: LoaderProps) {
  const gid = useUid('liq-g');
  const fid = useUid('liq-f');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const drops = qa<SVGEllipseElement>(svg, '[data-d]');
        let sink = 0;
        drops.forEach((d, i) => {
          const ph = fract(t / 1.5 - i * 0.14);
          const u = Math.min(1, ph / 0.62);
          const lift = ph < 0.62 ? 4 * u * (1 - u) : 0; // ballistic arc
          const v = ph < 0.62 ? Math.abs(1 - 2 * u) : 0;
          const land = ph >= 0.62 ? Math.max(0, 1 - (ph - 0.62) / 0.18) : 0;
          sink = Math.max(sink, land * Math.sin(Math.min(1, (ph - 0.62) / 0.18) * Math.PI));
          const rx = R * (1 - 0.2 * v * lift * 2 + 0.12 * land);
          const ry = R * (1 + 0.26 * v * Math.min(1, lift * 2.5) - 0.1 * land);
          d.setAttribute('cx', `${DX[i]}`);
          d.setAttribute('cy', (BASE + 1 - lift * 26).toFixed(2));
          d.setAttribute('rx', rx.toFixed(2));
          d.setAttribute('ry', ry.toFixed(2));
        });
        const bar = qa<SVGRectElement>(svg, '[data-b]')[0];
        bar.setAttribute('height', (7 + sink * 1.2).toFixed(2));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={gid} x1="20" y1="0" x2="80" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={color} />
              <stop offset="0.5" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
            <filter id={fid} x="-20%" y="-60%" width="140%" height="220%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.6" result="b" />
              <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
            </filter>
          </defs>
          <g filter={`url(#${fid})`} fill={`url(#${gid})`}>
            <rect data-b="" x="20" y={BASE} width="60" height="7" rx="3.5" />
            {DX.map((x, i) => (
              <ellipse key={i} data-d="" cx={x} cy={BASE + 1} rx={R} ry={R} />
            ))}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const liquidEllipsisMeta: LoaderMeta = {
  id: 'liquid-ellipsis',
  name: 'Liquid Ellipsis',
  category: 'text-typing',
  renderer: 'svg',
  dimension: '2d',
  description: 'Three gooey droplets rise from a liquid bar, stretch, and splash back in.',
  tags: ['ellipsis', 'dots', 'gooey', 'liquid', 'typing'],
  component: LiquidEllipsis,
};
