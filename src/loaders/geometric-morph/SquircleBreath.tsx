import { SvgLoader, useUid, easeInOutCubic, pingPong, fract, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { closedPath } from './_utils';

const LAYERS = 4;
const N = 72;
const PERIOD = 3.2;
const SIZES = [38, 29, 20, 11];

function squircle(a: number, n: number, buf: number[]) {
  const e = 2 / n;
  for (let k = 0; k < N; k++) {
    const th = (k / N) * TAU;
    const c = Math.cos(th), s = Math.sin(th);
    buf[k * 2] = Math.sign(c) * Math.pow(Math.abs(c), e) * a;
    buf[k * 2 + 1] = Math.sign(s) * Math.pow(Math.abs(s), e) * a;
  }
  return closedPath(buf);
}

/** Concentric superellipses breathe between circle and squircle while turning a quarter, each a beat behind. */
export function SquircleBreath(props: LoaderProps) {
  const id = useUid('sqb');
  const buf: number[] = new Array(N * 2).fill(0);
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const nodes = svg.querySelectorAll<SVGPathElement>('[data-sq]');
        nodes.forEach((node, k) => {
          const ph = t / PERIOD - k * 0.09;
          const m = pingPong(ph);
          const n = 2 + 2.8 * m;
          const a = SIZES[k] * (1 - 0.07 * m + 0.03 * (k === LAYERS - 1 ? m : 0));
          const rot = (Math.floor(ph) + easeInOutCubic(fract(ph))) * 90;
          node.setAttribute('d', squircle(a, n, buf));
          node.setAttribute('transform', `translate(50 50) rotate(${rot.toFixed(3)})`);
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor={accent} stopOpacity={1} />
              <stop offset="1" stopColor={accent} stopOpacity={0.55} />
            </radialGradient>
          </defs>
          {SIZES.map((_, k) => (
            <path
              key={k}
              data-sq=""
              transform="translate(50 50)"
              fill={k === LAYERS - 1 ? `url(#${id})` : k === LAYERS - 2 ? accent : 'none'}
              fillOpacity={k === LAYERS - 2 ? 0.12 : 1}
              stroke={k >= LAYERS - 2 ? accent : color}
              strokeOpacity={k === LAYERS - 1 ? 0 : [0.28, 0.55, 0.9][k]}
              strokeWidth={[2, 2.8, 3.6, 0][k]}
              strokeLinejoin="round"
            />
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const squircleBreathMeta: LoaderMeta = {
  id: 'geo-squircle-breath',
  name: 'Squircle Breath',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'Concentric superellipses breathe between circle and squircle, turning a quarter in a staggered wave.',
  tags: ['squircle', 'superellipse', 'breathing', 'concentric'],
  component: SquircleBreath,
};
