import { SvgLoader, useUid, fract, smoothstep, easeInOutQuint, type LoaderMeta, type LoaderProps } from '../../lib';
import { bump, qa } from './_utils';

const star = (r: number, k = 0.14) => {
  const c = r * k;
  return `M0 ${-r} C${c} ${-c * 1.4} ${c * 1.4} ${-c} ${r} 0 C${c * 1.4} ${c} ${c} ${c * 1.4} 0 ${r} C${-c} ${c * 1.4} ${-c * 1.4} ${c} ${-r} 0 C${-c * 1.4} ${-c} ${-c} ${-c * 1.4} 0 ${-r}Z`;
};
const P = 2.4;

/** A Gemini-like four-point spark that turns a quarter, breathes and sheds twinkling sparkles. */
export function SparkStar(props: LoaderProps) {
  const gid = useUid('spk-g');
  const fid = useUid('spk-f');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const n = Math.floor(t / P), p = fract(t / P);
        const q = easeInOutQuint(smoothstep(0.05, 0.75, p));
        const rot = (n + q) * 90;
        const s = 1 - 0.18 * Math.sin(Math.PI * q);
        qa(svg, '[data-main]').forEach((m) => m.setAttribute('transform', `translate(50 50) rotate(${rot}) scale(${s})`));
        qa(svg, '[data-glow]')[0].setAttribute('opacity', (0.35 + 0.4 * Math.sin(Math.PI * q)).toFixed(3));
        qa(svg, '[data-grad]')[0].setAttribute('gradientTransform', `rotate(${-rot * 1.5} 0.5 0.5)`);
        const sp = qa(svg, '[data-sp]');
        const pos = [
          [79, 23, 8],
          [23, 77, 6],
          [80, 75, 4.2],
        ];
        sp.forEach((e, i) => {
          const ph = fract(t / P + i * 0.37);
          const tw = bump(ph - 0.5, 0.5);
          const [x, y, r] = pos[i];
          e.setAttribute('transform', `translate(${x} ${y}) rotate(${ph * 90}) scale(${(r / 10) * (0.25 + 0.75 * tw)})`);
          e.setAttribute('opacity', (tw * 0.9).toFixed(3));
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={gid} data-grad="" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={accent} />
              <stop offset="0.55" stopColor={color} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
            <filter id={fid} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <g data-glow="" opacity={0.4}>
            <path data-main="" d={star(30)} fill={accent} filter={`url(#${fid})`} />
          </g>
          <path data-main="" d={star(30)} fill={`url(#${gid})`} />
          {[0, 1, 2].map((i) => (
            <path key={i} data-sp="" d={star(10, 0.16)} fill={i === 1 ? accent : color} opacity={0} />
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const sparkStarMeta: LoaderMeta = {
  id: 'spark-star',
  name: 'Spark Star',
  category: 'ai-thinking',
  renderer: 'svg',
  dimension: '2d',
  description: 'A four-point spark turns a quarter at a time, breathing and shedding twinkles.',
  tags: ['sparkle', 'star', 'gemini', 'twinkle'],
  component: SparkStar,
};
