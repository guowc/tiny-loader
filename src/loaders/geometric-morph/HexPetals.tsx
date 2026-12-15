import { SvgLoader, useUid, fract, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack, win, nodes, attrs } from './_utils';

const PERIOD = 2.4;
const R = 30;
const wedge = () => {
  // triangle with a vertex at the origin and its outer edge at angle ±30° (pointing right)
  const a = Math.PI / 6;
  return `M0 0L${(R * Math.cos(a)).toFixed(2)} ${(-R * Math.sin(a)).toFixed(2)}L${(R * Math.cos(a)).toFixed(2)} ${(R * Math.sin(a)).toFixed(2)}Z`;
};

/** A hexagon bursts into six wedges that flip outward like petals and snap back one sixth further round. */
export function HexPetals(props: LoaderProps) {
  const glow = useUid('hexp-glow');
  const d = wedge();
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const c = t / PERIOD;
        const k = Math.floor(c);
        const p = fract(c);
        const base = (k + easeOutBack(win(p, 0.15, 0.7), 1.6)) * 60;
        const main = nodes(svg, 'w');
        const acc = nodes(svg, 'a');
        const glows = nodes(svg, 'gw');
        for (let i = 0; i < 6; i++) {
          const lp = win(p, 0.05 + i * 0.025, 0.75);
          const open = Math.sin(Math.PI * easeInOutCubic(lp));
          const ang = i * 60 + base;
          const dist = 1.2 + 9 * open;
          const spin = 120 * easeInOutCubic(lp);
          // spin each wedge about its own centroid (2/3 of the way to the outer edge midpoint)
          const cxw = R * 0.577;
          const tr = `rotate(${ang.toFixed(3)} 50 50) translate(${(50 + dist).toFixed(3)} 50) translate(${cxw.toFixed(2)} 0) rotate(${spin.toFixed(2)}) scale(${(1 - 0.18 * open).toFixed(3)}) translate(${(-cxw).toFixed(2)} 0)`;
          attrs(main[i], { transform: tr });
          attrs(acc[i], { transform: tr, opacity: open * 0.9 });
          attrs(glows[i], { transform: tr, opacity: 0.25 + open * 0.6 });
        }
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          <g filter={`url(#${glow})`}>
            {Array.from({ length: 6 }, (_, i) => <path key={i} data-gw="" d={d} fill={accent} />)}
          </g>
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <path data-w="" d={d} fill={color} fillOpacity={0.9 - (i % 2) * 0.25} stroke={color} strokeOpacity={0.9 - (i % 2) * 0.25} strokeWidth="1.6" strokeLinejoin="round" />
              <path data-a="" d={d} fill={accent} stroke={accent} strokeWidth="1.6" strokeLinejoin="round" opacity="0" />
            </g>
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const hexPetalsMeta: LoaderMeta = {
  id: 'geo-hex-petals',
  name: 'Hex Petals',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'A hexagon bursts into six wedges that flip outward like petals and snap back a sixth further round.',
  tags: ['hexagon', 'wedges', 'burst', 'petals'],
  component: HexPetals,
};
