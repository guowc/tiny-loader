import { SvgLoader, useUid, fract, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeInOutBack, win, nodes, attrs } from './_utils';

const PERIOD = 2.4;
const R = 32;

/** Two interlocking drops swirl a half turn with overshoot, trading size as the S-curve between them breathes. */
export function TwinDrops(props: LoaderProps) {
  const glow = useUid('twin-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const c = t / PERIOD;
        const k = Math.floor(c);
        const p = fract(c);
        const rot = (k + easeInOutBack(win(p, 0.15, 0.7))) * 180;
        const m = 0.32 * Math.sin(Math.PI * 2 * easeInOutSine(p));
        const a = (R / 2) * (1 + m), b = R - a;
        const mid = a - b; // y of S-curve centre point
        // right drop: top → right outer arc → bottom → small circle b (bulging left) → mid → circle a (bulging right) → top
        const dA = `M50 ${50 - R}A${R} ${R} 0 0 1 50 ${50 + R}A${b.toFixed(3)} ${b.toFixed(3)} 0 0 1 50 ${(50 + mid).toFixed(3)}A${a.toFixed(3)} ${a.toFixed(3)} 0 0 0 50 ${50 - R}Z`;
        const dB = `M50 ${50 - R}A${R} ${R} 0 0 0 50 ${50 + R}A${b.toFixed(3)} ${b.toFixed(3)} 0 0 1 50 ${(50 + mid).toFixed(3)}A${a.toFixed(3)} ${a.toFixed(3)} 0 0 0 50 ${50 - R}Z`;
        nodes(svg, 'a').forEach((n) => n.setAttribute('d', dA));
        nodes(svg, 'b').forEach((n) => n.setAttribute('d', dB));
        attrs(nodes(svg, 'rot')[0], { transform: `rotate(${rot.toFixed(3)} 50 50)` });
        const dots = nodes(svg, 'd');
        attrs(dots[0], { cy: 50 - R + a, r: Math.max(1.2, a * 0.26) });
        attrs(dots[1], { cy: 50 + R - b, r: Math.max(1.2, b * 0.26) });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
          </defs>
          <g data-rot="">
            <path data-a="" fill={accent} opacity="0.7" filter={`url(#${glow})`} />
            <path data-b="" fill={color} fillOpacity="0.9" stroke={color} strokeOpacity="0.9" strokeWidth="1.2" />
            <path data-a="" fill={accent} stroke={accent} strokeWidth="1.2" />
            <circle data-d="" cx="50" r="3" fill={color} />
            <circle data-d="" cx="50" r="3" fill={accent} />
          </g>
          <circle cx="50" cy="50" r={R + 0.6} fill="none" stroke={color} strokeOpacity="0.25" strokeWidth="1.6" />
        </>
      )}
    </SvgLoader>
  );
}

export const twinDropsMeta: LoaderMeta = {
  id: 'geo-twin-drops',
  name: 'Twin Drops',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'Two interlocking drops swirl a half turn with overshoot, trading size as the S-curve between them breathes.',
  tags: ['yin-yang', 'drops', 'swirl', 's-curve'],
  component: TwinDrops,
};
