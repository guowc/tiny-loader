import { SvgLoader, easeInOutSine, fract, lerp, type LoaderMeta, type LoaderProps } from '../../lib';
import { q } from './_utils';

const N = 8, FALL = 0.55;

/** Apple-style eight-spoke spinner, lit by a continuously gliding comet instead of discrete steps. */
export function SegmentComet(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const c = fract(t / 0.95) * N;
        const base = q(svg, 'b'), hi = q(svg, 'h');
        for (let i = 0; i < N; i++) {
          const d = fract((c - i) / N) * N; // distance behind the head
          let a = Math.exp(-d * FALL);
          if (d > N - 1) a = lerp(Math.exp(-(N - 1) * FALL), 1, easeInOutSine(d - (N - 1)));
          base[i].setAttribute('stroke-opacity', (0.14 + 0.86 * a).toFixed(3));
          hi[i].setAttribute('stroke-opacity', Math.pow(a, 3).toFixed(3));
        }
      }}
    >
      {({ color, accent }) => (
        <>
          {Array.from({ length: N }, (_, i) => (
            <g key={i} transform={`rotate(${(i * 360) / N} 50 50)`} strokeWidth="10" strokeLinecap="round">
              <line data-b="" x1="50" y1="13" x2="50" y2="30" stroke={color} />
              <line data-h="" x1="50" y1="13" x2="50" y2="30" stroke={accent} />
            </g>
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const segmentCometMeta: LoaderMeta = {
  id: 'segment-comet',
  name: 'Segment Comet',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'Eight bold spokes lit by a smoothly gliding comet with a soft fading tail.',
  tags: ['spinner', 'spokes', 'ios', 'comet'],
  component: SegmentComet,
};
