import { fract, SvgLoader, useUid, easeInOutCubic, clamp, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, nodes } from './_utils';

const R = 27, T = 5.5, PERIOD = 1.7;
const SPARK = 'M0 -15 C1.6 -4.4 4.4 -1.6 15 0 C4.4 1.6 1.6 4.4 0 15 C-1.6 4.4 -4.4 1.6 -15 0 C-4.4 -1.6 -1.6 -4.4 0 -15 Z';

/** A thick coin flipping on its axis with a sweeping specular highlight. */
export function CoinFlip(props: LoaderProps) {
  const faceA = useUid('coin-a');
  const faceB = useUid('coin-b');
  const spec = useUid('coin-spec');
  const shadow = useUid('coin-shadow');
  const shadeId = useUid('coin-shade');
  const haloF = useUid('coin-halo');
  const rimG = useUid('coin-rim');
  const floorSh = useUid('coin-fs');
  const hlG = useUid('coin-hl');
  const soft = useUid('coin-soft');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / PERIOD);
        const f = fract(t / PERIOD);
        const e = easeInOutCubic(clamp(f / 0.62));
        const th = Math.PI * (k + e);
        const c = Math.cos(th), s = Math.sin(th);
        const lift = Math.sin(Math.PI * e);
        const cx = 50, cy = 45 - lift * 6;
        const rx = Math.max(0.01, R * Math.abs(c));
        const showA = c >= 0; // face A toward viewer
        const off = (T / 2) * s;
        const front = cx + off * Math.sign(c || 1), back = cx - off * Math.sign(c || 1);
        const [rimBack, rimRect, face, shade, sheen, emblem, ring] = nodes<SVGGraphicsElement>(svg, 'c');
        attrs(rimBack, { cx: back, cy, rx });
        attrs(rimRect, { x: Math.min(front, back), y: cy - R, width: Math.abs(front - back), height: 2 * R });
        attrs(face, { cx: front, cy, rx, fill: `url(#${showA ? faceA : faceB})` });
        attrs(shade, { cx: front, cy, rx });
        attrs(ring, { cx: front, cy, rx: rx * 0.78, ry: R * 0.78 });
        // specular band sweeps across the face as it turns
        const h = 0.5 - 0.85 * Math.sin(th * 2) * 0.5 - 0.35 * s * Math.sign(c || 1);
        attrs(nodes(svg, 'spec')[0], { x1: h - 0.3, x2: h + 0.3 });
        attrs(sheen, { cx: front, cy, rx, opacity: 0.35 + 0.5 * Math.abs(s) });
        const sx = Math.max(0.001, Math.abs(c));
        attrs(emblem, { transform: `translate(${front.toFixed(2)} ${cy.toFixed(2)}) scale(${sx.toFixed(3)} 1)`, 'fill-opacity': showA ? 0.55 : 0.4 });
        // halo: a blurred accent disc behind the coin, flaring as it spins edge-on
        attrs(nodes(svg, 'halo')[0], { cx, cy, rx: R * (0.75 + 0.35 * Math.abs(c)) + 4, ry: R + 4, opacity: 0.35 + 0.4 * lift });
        attrs(nodes(svg, 'sh')[0], { rx: 24 - lift * 8, 'fill-opacity': 0.9 - lift * 0.45 });
        attrs(nodes(svg, 'fs')[0], { rx: 18 - lift * 6, opacity: 1 - lift * 0.5 });
        attrs(nodes(svg, 'eb')[0], { cx: back, cy, rx });
        attrs(nodes(svg, 'er')[0], { x: Math.min(front, back), y: cy - R, width: Math.abs(front - back), height: 2 * R });
        attrs(nodes(svg, 'hl')[0], { cx: front, cy, rx: Math.max(0.01, rx - 0.6), ry: R - 0.6 });
        attrs(nodes(svg, 'sp')[0], { cx: front - rx * 0.38, cy: cy - R * 0.55, rx: Math.max(0.01, rx * 0.26), opacity: 0.25 + 0.4 * Math.abs(c) });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={faceA} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={color} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
            <linearGradient id={faceB} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={accent} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
            <linearGradient data-spec="" id={spec} x1="0.2" y1="0" x2="0.8" y2="0.25">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.45" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={shadeId} x1="0.1" y1="0" x2="0.9" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
              <stop offset="0.38" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.62" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.5" />
            </linearGradient>
            <linearGradient id={rimG} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
              <stop offset="0.5" stopColor="#000" stopOpacity="0.2" />
              <stop offset="1" stopColor="#000" stopOpacity="0.55" />
            </linearGradient>
            <radialGradient id={floorSh}>
              <stop offset="0" stopColor="#000" stopOpacity="0.55" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={hlG} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
              <stop offset="0.45" stopColor="#fff" stopOpacity="0.1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <filter id={soft} x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="1.4" />
            </filter>
            <filter id={haloF} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <radialGradient id={shadow}>
              <stop offset="0" stopColor={accent} stopOpacity="0.4" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse data-halo="" cx="50" cy="45" rx={R} ry={R} fill={accent} filter={`url(#${haloF})`} />
          <ellipse data-fs="" cx="50" cy="88" rx="20" ry="3" fill={`url(#${floorSh})`} />
          <ellipse data-sh="" cx="50" cy="88" rx="24" ry="3.6" fill={`url(#${shadow})`} />
          <g data-edge="">
            <ellipse data-c="" cx="50" cy="45" rx={R} ry={R} fill={color} fillOpacity="0.7" />
            <rect data-c="" x="50" y="18" width="0" height={2 * R} fill={color} fillOpacity="0.7" />
          </g>
          <ellipse data-eb="" cx="50" cy="45" rx={R} ry={R} fill={`url(#${rimG})`} />
          <rect data-er="" x="50" y="18" width="0" height={2 * R} fill={`url(#${rimG})`} />
          <ellipse data-c="" cx="50" cy="45" rx={R} ry={R} />
          <ellipse data-c="" cx="50" cy="45" rx={R} ry={R} fill={`url(#${shadeId})`} />
          <ellipse data-c="" cx="50" cy="45" rx={R} ry={R} fill={`url(#${spec})`} />
          <path data-c="" d={SPARK} fill="#0b0b10" fillOpacity="0.55" />
          <ellipse data-c="" cx="50" cy="45" rx={R} ry={R} fill="none" stroke="#0b0b10" strokeOpacity="0.3" strokeWidth="1.6" />
          <ellipse data-hl="" cx="50" cy="45" rx={R} ry={R} fill="none" stroke={`url(#${hlG})`} strokeWidth="1.3" />
          <ellipse data-sp="" cx="40" cy="30" rx="7" ry="3.2" fill="#fff" opacity="0.5" filter={`url(#${soft})`} />
        </>
      )}
    </SvgLoader>
  );
}

export const coinFlipMeta: LoaderMeta = {
  id: 'coin-flip-3d',
  name: 'Coin Flip',
  category: 'pseudo-3d',
  renderer: 'svg',
  dimension: 'pseudo-3d',
  description: 'A thick glowing coin flipping on its axis with a sweeping specular glint.',
  tags: ['coin', 'flip', 'specular', 'disc'],
  component: CoinFlip,
};
