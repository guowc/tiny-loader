import { SvgLoader, useUid, TAU, lerp, fract, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';
import { polyRadius, easeOutBack, win, nodes, attrs } from './_utils';

const N = 96;
const STAGE = 1.15;
// circle → triangle → square → circle; size factors equalise visual weight
const SHAPES: [number, number][] = [[0, 0.86], [3, 1.12], [4, 0.98]];

/** One bold shape snaps circle → triangle → square with a springy twist each beat. */
export function ShapeShifter(props: LoaderProps) {
  const glow = useUid('ss-glow');
  const grad = useUid('ss-grad');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const s = t / STAGE;
        const k = Math.floor(s);
        const p = fract(s);
        const m = easeInOutCubic(win(p, 0.3, 0.55));
        const spin = easeOutBack(win(p, 0.28, 0.66), 2.2);
        const [ka, sa] = SHAPES[k % 3];
        const [kb, sb] = SHAPES[(k + 1) % 3];
        const rot = (k + spin) * (TAU / 3);
        // squash on landing
        const land = Math.sin(Math.PI * win(p, 0.62, 0.38)) * (1 - win(p, 0.62, 0.38));
        const sx = 1 + 0.06 * land, sy = 1 - 0.06 * land;
        let d = '';
        for (let i = 0; i < N; i++) {
          const th = (i / N) * TAU;
          const r = 34 * lerp(polyRadius(ka, th) * sa, polyRadius(kb, th) * sb, m);
          const x = Math.cos(th + rot) * r * sx, y = Math.sin(th + rot) * r * sy;
          d += `${i ? 'L' : 'M'}${(50 + x).toFixed(2)} ${(52 + y).toFixed(2)}`;
        }
        d += 'Z';
        nodes(svg, 'p').forEach((n) => n.setAttribute('d', d));
        attrs(nodes(svg, 'g')[0], { 'stroke-opacity': 0.35 + 0.4 * Math.sin(Math.PI * m) });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <linearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={accent} stopOpacity="0.5" />
              <stop offset="1" stopColor={accent} stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path data-p="" data-g="" fill="none" stroke={accent} strokeWidth="7" filter={`url(#${glow})`} strokeLinejoin="round" />
          <path data-p="" fill={`url(#${grad})`} stroke={color} strokeWidth="3.2" strokeLinejoin="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const shapeShifterMeta: LoaderMeta = {
  id: 'geo-shape-shifter',
  name: 'Shape Shifter',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'One bold shape snaps from circle to triangle to square with a springy twist each beat.',
  tags: ['morph', 'polygon', 'circle', 'overshoot'],
  component: ShapeShifter,
};
