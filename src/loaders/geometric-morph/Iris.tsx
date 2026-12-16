import { SvgLoader, useUid, fract, easeInOutCubic, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack, win, nodes, attrs } from './_utils';

const PERIOD = 2.6;
const RO = 34;

/** A camera iris closes to a pinhole and springs open again, revealing a glowing core. */
export function Iris(props: LoaderProps) {
  const mask = useUid('iris-m');
  const glow = useUid('iris-g');
  const core = useUid('iris-c');
  const shd = useUid('iris-sh');
  const bez = useUid('iris-bz');
  const glare = useUid('iris-gl');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / PERIOD);
        const close = easeInOutCubic(win(p, 0.05, 0.38));
        const open = easeOutBack(win(p, 0.55, 0.4), 1.9);
        const o = 1 - close + close * open; // 1 open → 0 closed → 1
        const r = 4 + 22 * o;
        const rot = -1.1 * (1 - o) + Math.floor(t / PERIOD) * (TAU / 6) + (TAU / 6) * open * close;
        const V: [number, number][] = [];
        for (let i = 0; i < 6; i++) {
          const a = rot + (i * TAU) / 6;
          V.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
        }
        let hex = '';
        V.forEach(([x, y], i) => (hex += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`));
        nodes(svg, 'hole').forEach((n) => n.setAttribute('d', hex + 'Z'));
        const seams = nodes(svg, 'seam');
        for (let i = 0; i < 6; i++) {
          const [x0, y0] = V[i];
          const [xp, yp] = V[(i + 5) % 6];
          const dx = x0 - xp, dy = y0 - yp;
          const L = Math.hypot(dx, dy) || 1;
          attrs(seams[i], { x1: x0, y1: y0, x2: x0 + (dx / L) * 80, y2: y0 + (dy / L) * 80 });
        }
        const blades = nodes(svg, 'blade');
        for (let i = 0; i < 6; i++) {
          const j = (i + 1) % 6;
          const di = [V[i][0] - V[(i + 5) % 6][0], V[i][1] - V[(i + 5) % 6][1]];
          const dj = [V[j][0] - V[i][0], V[j][1] - V[i][1]];
          const li = Math.hypot(di[0], di[1]) || 1, lj = Math.hypot(dj[0], dj[1]) || 1;
          const pts = [V[i], [V[i][0] + (di[0] / li) * 80, V[i][1] + (di[1] / li) * 80], [V[j][0] + (dj[0] / lj) * 80, V[j][1] + (dj[1] / lj) * 80], V[j]];
          blades[i].setAttribute('d', 'M' + pts.map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join('L') + 'Z');
        }
        attrs(nodes(svg, 'core')[0], { r: 6 + 14 * o, opacity: 0.5 + 0.5 * o });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <circle cx="50" cy="50" r={RO} fill="#fff" />
              <path data-hole="" fill="#000" stroke="#000" strokeWidth="1" strokeLinejoin="round" />
              <g stroke="#000" strokeWidth="2.4">
                {Array.from({ length: 6 }, (_, i) => <line key={i} data-seam="" />)}
              </g>
            </mask>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <linearGradient id={shd} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
              <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id={bez} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
              <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.5" />
            </linearGradient>
            <radialGradient id={glare} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={core}>
              <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
              <stop offset="0.35" stopColor={accent} stopOpacity="0.9" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r={RO + 1} fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="5" filter={`url(#${glow})`} />
          <circle data-core="" cx="50" cy="50" r="18" fill={`url(#${core})`} />
          <g mask={`url(#${mask})`}>
            {[0.95, 0.78, 0.88, 0.72, 0.92, 0.82].map((o, i) => <path key={i} data-blade="" fill={color} fillOpacity={o} />)}
            {/* world-fixed metal shading over the blades */}
            <circle cx="50" cy="50" r={RO} fill={`url(#${shd})`} />
          </g>
          {/* glass glare */}
          <ellipse cx="37" cy="31" rx="15" ry="8" transform="rotate(-35 37 31)" fill={`url(#${glare})`} />
          {/* thick bezel with lit edge */}
          <circle cx="50" cy="50" r={RO + 1.5} fill="none" stroke={color} strokeWidth="5" />
          <circle cx="50" cy="50" r={RO + 1.5} fill="none" stroke={`url(#${bez})`} strokeWidth="5" />
          <circle cx="50" cy="50" r={RO - 0.6} fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="1.2" />
        </>
      )}
    </SvgLoader>
  );
}

export const irisMeta: LoaderMeta = {
  id: 'geo-iris',
  name: 'Iris',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'A metal six-blade camera iris behind glass closes to a pinhole and springs open over a glowing core.',
  tags: ['iris', 'aperture', 'hexagon', 'shutter'],
  component: Iris,
};
