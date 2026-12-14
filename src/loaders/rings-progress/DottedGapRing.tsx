import { SvgLoader, easeInOutCubic, smoothstep, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 14;
const STEP = 0.32;

/** A ring of dots where a soft gap hops around, neighbours swelling as it passes. */
export function DottedGapRing(props: LoaderProps) {
  const dots = Array.from({ length: N }, (_, i) => i);
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const g = Math.floor(t / STEP) + easeInOutCubic((t / STEP) % 1); // gap position in dot units
        const base = svg.querySelectorAll('[data-d]');
        const hi = svg.querySelectorAll('[data-a]');
        for (let i = 0; i < N; i++) {
          let d = Math.abs((((i - g) % N) + N) % N);
          d = Math.min(d, N - d);
          const vis = smoothstep(0.25, 1.7, d);
          const swell = 1 + 0.35 * Math.exp(-((d - 2) ** 2) * 1.2);
          const r = 4.4 * vis * swell;
          base[i].setAttribute('r', r.toFixed(2));
          base[i].setAttribute('fill-opacity', (0.3 + 0.7 * vis * (0.55 + 0.45 * Math.exp(-((d - 2) ** 2) * 0.4))).toFixed(3));
          hi[i].setAttribute('r', r.toFixed(2));
          hi[i].setAttribute('fill-opacity', (Math.exp(-((d - 2) ** 2) * 1.5) * 0.9).toFixed(3));
        }
        svg.querySelector('[data-rot]')!.setAttribute('transform', `rotate(${(t * 18) % 360} 50 50)`);
      }}
    >
      {({ color, accent }) => (
        <g data-rot="">
          {dots.map((i) => {
            const a = (i / N) * TAU - Math.PI / 2;
            const x = 50 + Math.cos(a) * 37, y = 50 + Math.sin(a) * 37;
            return (
              <g key={i}>
                <circle data-d="" cx={x} cy={y} r="4" fill={color} />
                <circle data-a="" cx={x} cy={y} r="4" fill={accent} fillOpacity={0} />
              </g>
            );
          })}
        </g>
      )}
    </SvgLoader>
  );
}

export const dottedGapRingMeta: LoaderMeta = {
  id: 'dotted-gap-ring',
  name: 'Dotted Gap Ring',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'A soft gap hops around a ring of dots, its neighbours swelling as it passes.',
  tags: ['dots', 'ring', 'gap', 'minimal'],
  component: DottedGapRing,
};
