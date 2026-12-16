import { SvgLoader, useUid, fract, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeInOutBack, win, nodes, attrs } from './_utils';

const PERIOD = 2.4;
const R = 32;

/** Two interlocking drops swirl a half turn with overshoot, trading size as the S-curve between them breathes. */
export function TwinDrops(props: LoaderProps) {
  const glow = useUid('twin-glow');
  const shd = useUid('twin-shade');
  const spec = useUid('twin-spec');
  const rim = useUid('twin-rim');
  const soft = useUid('twin-soft');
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
            <filter id={soft} x="-50%" y="-200%" width="200%" height="500%">
              <feGaussianBlur stdDeviation="2" />
            </filter>
            <linearGradient id={shd} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
              <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.38" />
            </linearGradient>
            <radialGradient id={spec} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="89" rx="26" ry="3.6" fill="#000" opacity="0.35" filter={`url(#${soft})`} />
          <g data-rot="">
            <path data-a="" fill={accent} opacity="0.7" filter={`url(#${glow})`} />
            <path data-b="" fill={color} fillOpacity="0.92" stroke={color} strokeOpacity="0.92" strokeWidth="1.2" />
            <path data-a="" fill={accent} stroke={accent} strokeWidth="1.2" />
            <circle data-d="" cx="50" r="3" fill={color} />
            <circle data-d="" cx="50" r="3" fill={accent} />
          </g>
          {/* world-fixed glass material over the marble: shading, specular, rim */}
          <circle cx="50" cy="50" r={R + 0.6} fill={`url(#${shd})`} />
          <ellipse cx="38" cy="32" rx="13" ry="7.5" transform="rotate(-35 38 32)" fill={`url(#${spec})`} />
          <circle cx="50" cy="50" r={R - 0.2} fill="none" stroke={`url(#${rim})`} strokeWidth="1.6" />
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
  description: 'A glossy marble of two interlocking drops swirls a half turn with overshoot as the S-curve between them breathes.',
  tags: ['yin-yang', 'drops', 'swirl', 's-curve'],
  component: TwinDrops,
};
