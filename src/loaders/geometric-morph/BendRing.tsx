import { SvgLoader, useUid, fract, lerp, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack, win, nodes, attrs } from './_utils';

const PERIOD = 2.6;
const RR = 26;
const N = 72;

/** A straight bar curls into a ring, its glowing ends clicking together, then uncurls a quarter turn on. */
export function BendRing(props: LoaderProps) {
  const glow = useUid('bend-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const c = t / PERIOD;
        const k = Math.floor(c);
        const p = fract(c);
        const curl = easeOutBack(win(p, 0.05, 0.4), 1.3);
        const uncurl = easeInOutCubic(win(p, 0.62, 0.34));
        const s = Math.max(0, curl * (1 - uncurl));
        const L = lerp(76, Math.PI * 2 * RR, Math.min(1, s));
        const rot = (k + easeInOutCubic(win(p, 0.4, 0.55))) * 90;
        const kap = s / RR; // curvature
        const sweep = L * kap;
        let d = '';
        const pts: [number, number][] = [];
        // arc centred on its midpoint; midpoint at top; shift so ring centre lands at origin
        const midY = kap > 1e-4 ? -(1 / kap) * (1 - Math.cos(Math.min(Math.PI, sweep / 2))) / 2 : 0;
        for (let i = 0; i <= N; i++) {
          const u = (i / N - 0.5) * L;
          let x: number, y: number;
          if (kap < 1e-4) {
            x = u;
            y = 0;
          } else {
            const a = u * kap;
            x = Math.sin(a) / kap;
            y = (1 - Math.cos(a)) / kap;
          }
          pts.push([x, y + midY]);
        }
        const cr = Math.cos((rot * Math.PI) / 180), sr = Math.sin((rot * Math.PI) / 180);
        pts.forEach(([x, y], i) => {
          const X = 50 + x * cr - y * sr, Y = 50 + x * sr + y * cr;
          pts[i] = [X, Y];
          d += `${i ? 'L' : 'M'}${X.toFixed(2)} ${Y.toFixed(2)}`;
        });
        nodes(svg, 'p').forEach((n) => n.setAttribute('d', d));
        const ends = nodes(svg, 'e');
        const flash = Math.max(0, 1 - Math.abs(p - 0.42) / 0.12) * (s > 0.97 ? 1 : 0.4);
        attrs(ends[0], { cx: pts[0][0], cy: pts[0][1], r: 3.2 + 1.5 * flash });
        attrs(ends[1], { cx: pts[N][0], cy: pts[N][1], r: 3.2 + 1.5 * flash });
        attrs(nodes(svg, 'f')[0], { cx: (pts[0][0] + pts[N][0]) / 2, cy: (pts[0][1] + pts[N][1]) / 2, r: 3 + 6 * flash, opacity: flash });
        attrs(nodes(svg, 'g')[0], { 'stroke-opacity': 0.3 + 0.4 * s });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          <path data-p="" data-g="" fill="none" stroke={accent} strokeWidth="8" strokeLinecap="round" filter={`url(#${glow})`} />
          <path data-p="" fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
          <circle data-f="" r="4" fill={accent} opacity="0" filter={`url(#${glow})`} />
          <circle data-e="" r="3.2" fill={accent} />
          <circle data-e="" r="3.2" fill={accent} />
        </>
      )}
    </SvgLoader>
  );
}

export const bendRingMeta: LoaderMeta = {
  id: 'geo-bend-ring',
  name: 'Bend Ring',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'A straight bar curls into a ring until its glowing ends click together, then uncurls a quarter turn on.',
  tags: ['line', 'ring', 'curl', 'bend'],
  component: BendRing,
};
