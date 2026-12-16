import { SvgLoader, useUid, fract, lerp, easeInOutCubic, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack, nodes } from './_utils';
import { MatDefs, url, useMat } from './_mat';

const P = 5.2;
const GAP = 15;

/** Eye shapes as one quadratic stroke: [x0, y0, cx, cy, x1, y1, strokeWidth] relative to the eye centre. */
type Shape = number[];
// a vertical capsule is a degenerate arch (both ends at the bottom, apex at the top), so it
// spreads symmetrically into the happy "^" without ever slanting
const OPEN: Shape = [0, 8.5, 0, -25.5, 0, 8.5, 13];
const HAPPY: Shape = [-9, 4.5, 0, -12, 9, 4.5, 6.5];

type Key = { p: number; x: number; y: number; s: Shape; b?: number; e: (t: number) => number };
const back = (t: number) => easeOutBack(t, 2.2);
const fast = (t: number) => t * t * (3 - 2 * t);
const KEYS: Key[] = [
  { p: 0.0, x: 0, y: 0, s: OPEN, e: easeInOutCubic },
  { p: 0.05, x: 0, y: 0, s: OPEN, e: easeInOutCubic },
  { p: 0.14, x: -10, y: -1.5, s: OPEN, e: back },
  { p: 0.28, x: -10, y: -1.5, s: OPEN, e: easeInOutCubic },
  { p: 0.4, x: 10, y: -1.5, s: OPEN, e: back },
  { p: 0.5, x: 10, y: -1.5, s: OPEN, e: easeInOutCubic },
  { p: 0.58, x: 0, y: 0, s: OPEN, e: easeInOutCubic },
  { p: 0.615, x: 0, y: 0.5, s: OPEN, b: 0.1, e: fast },
  { p: 0.66, x: 0, y: 0, s: OPEN, e: fast },
  { p: 0.7, x: 0, y: 0, s: OPEN, e: easeInOutCubic },
  { p: 0.78, x: 0, y: -2.5, s: HAPPY, e: back },
  { p: 0.9, x: 0, y: -2.5, s: HAPPY, e: easeInOutSine },
  { p: 1.0, x: 0, y: 0, s: OPEN, e: easeInOutCubic },
];

function sample(p: number) {
  let i = 1;
  while (i < KEYS.length - 1 && KEYS[i].p < p) i++;
  const a = KEYS[i - 1], b = KEYS[i];
  const u = b.e(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))));
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), b: lerp(a.b ?? 1, b.b ?? 1, u), s: a.s.map((v, j) => lerp(v, b.s[j], u)) };
}

/** Two capsule eyes glance left and right, blink, and squint into a happy smile. */
export function BotEyes(props: LoaderProps) {
  const blur = useUid('beye-blur');
  const halo = useUid('beye-halo');
  const m = useMat('beye');
  const visor = useUid('beye-visor');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const { x, y, b, s } = sample(fract(t / P));
        const bob = Math.sin((t / P) * Math.PI * 4) * 0.6;
        const strokes = nodes(svg, 'eye');
        const glows = nodes(svg, 'eg');
        const his = nodes(svg, 'ehi');
        [-1, 1].forEach((side, i) => {
          const cx = 50 + side * GAP + x, cy = 50 + y + bob;
          const tf = `translate(0 ${(cy * (1 - b)).toFixed(2)}) scale(1 ${b.toFixed(3)})`;
          const d = `M${(cx + s[0]).toFixed(2)} ${(cy + s[1]).toFixed(2)}Q${(cx + s[2]).toFixed(2)} ${(cy + s[3]).toFixed(2)} ${(cx + s[4]).toFixed(2)} ${(cy + s[5]).toFixed(2)}`;
          const sw = (s[6]).toFixed(2);
          strokes[i].setAttribute('d', d);
          strokes[i].setAttribute('stroke-width', sw);
          strokes[i].setAttribute('transform', tf);
          glows[i].setAttribute('transform', tf);
          glows[i].setAttribute('d', d);
          glows[i].setAttribute('stroke-width', (s[6] + 4).toFixed(2));
          // glossy core highlight on each eye, offset toward the key light
          his[i].setAttribute('d', d);
          his[i].setAttribute('transform', tf);
          his[i].setAttribute('stroke-width', (s[6] * 0.34).toFixed(2));
        });
        const h = nodes(svg, 'h')[0];
        h.setAttribute('cx', (50 + x * 0.6).toFixed(2));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={blur} x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="3.2" />
            </filter>
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity="0.32" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <MatDefs m={m} drop={2.6} />
          <linearGradient id={visor} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.2" />
            <stop offset="0.5" stopColor={accent} stopOpacity="0.1" />
            <stop offset="1" stopColor={color} stopOpacity="0.06" />
          </linearGradient>
          <ellipse data-h="" cx="50" cy="50" rx="40" ry="30" fill={`url(#${halo})`} />
          {/* dark glass visor the eyes glow behind */}
          <g filter={url(m.drop)}>
            <rect x="13" y="27" width="74" height="46" rx="23" fill="#0b0b12" fillOpacity="0.92" />
          </g>
          <rect x="13" y="27" width="74" height="46" rx="23" fill={`url(#${visor})`} />
          <rect x="13" y="27" width="74" height="46" rx="23" fill={url(m.glass)} />
          <rect x="13.7" y="27.7" width="72.6" height="44.6" rx="22.3" fill="none" stroke={url(m.rim)} strokeWidth="1.4" />
          <path d="M24 36 C30 31 40 30 50 30" fill="none" stroke="#fff" strokeOpacity="0.32" strokeWidth="2.2" strokeLinecap="round" filter={url(m.soft)} />
          <g fill="none" stroke={accent} strokeOpacity="0.85" strokeLinecap="round" filter={`url(#${blur})`}>
            <path data-eg="" />
            <path data-eg="" />
          </g>
          <g fill="none" stroke={color} strokeLinecap="round">
            <path data-eye="" />
            <path data-eye="" />
          </g>
          <g fill="none" stroke="#fff" strokeOpacity="0.75" strokeLinecap="round" transform="translate(-0.9 -1.6)" filter={url(m.soft)}>
            <path data-ehi="" />
            <path data-ehi="" />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const botEyesMeta: LoaderMeta = {
  id: 'sig-bot-eyes',
  name: 'Bot Eyes',
  category: 'signature',
  renderer: 'svg',
  dimension: '2d',
  description: 'Two capsule eyes glance left and right, blink, and squint into a happy smile.',
  tags: ['eyes', 'assistant', 'character', 'blink', 'smile'],
  component: BotEyes,
};
