import { SvgLoader, easeInOutSine, fract, lerp, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 12;

/** iOS-style 12-tick spinner, but lit by a continuously moving comet instead of discrete steps. */
export function SegmentComet(props: LoaderProps) {
  const ticks = Array.from({ length: N }, (_, i) => i);
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const c = fract(t / 1.1) * N;
        const base = svg.querySelectorAll<SVGLineElement>('[data-b]');
        const hi = svg.querySelectorAll<SVGLineElement>('[data-h]');
        for (let i = 0; i < N; i++) {
          const d = fract((c - i) / N) * N; // distance behind the head
          let a = Math.exp(-d * 0.42);
          if (d > N - 1) a = lerp(Math.exp(-(N - 1) * 0.42), 1, easeInOutSine(d - (N - 1)));
          base[i].setAttribute('stroke-opacity', (0.12 + 0.88 * a).toFixed(3));
          hi[i].setAttribute('stroke-opacity', Math.pow(a, 2.2).toFixed(3));
        }
      }}
    >
      {({ color, accent }) => (
        <>
          {ticks.map((i) => (
            <g key={i} transform={`rotate(${(i * 360) / N} 50 50)`}>
              <line data-b="" x1="50" y1="12" x2="50" y2="28" stroke={color} strokeWidth="6.5" strokeLinecap="round" />
              <line data-h="" x1="50" y1="12" x2="50" y2="28" stroke={accent} strokeWidth="6.5" strokeLinecap="round" />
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
  description: 'Twelve ticks lit by a smoothly travelling comet with a soft fading tail.',
  tags: ['spinner', 'ticks', 'ios', 'comet'],
  component: SegmentComet,
};
