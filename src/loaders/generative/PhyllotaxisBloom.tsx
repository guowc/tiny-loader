import { SvgLoader, useUid, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 130;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const PTS = Array.from({ length: N }, (_, i) => {
  const k = (i + 0.5) / N;
  const r = 41 * Math.sqrt(k);
  const a = i * GOLDEN;
  return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r, k };
});

/** A golden-angle sunflower spiral blooming in waves that ripple outward from its heart. */
export function PhyllotaxisBloom(props: LoaderProps) {
  const id = useUid('phyl');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const dots = svg.querySelectorAll('[data-p]');
        for (let i = 0; i < N; i++) {
          const { k } = PTS[i];
          const wave = 0.5 + 0.5 * Math.sin(TAU * (t / 2.2 - Math.sqrt(k) * 1.4));
          const r = (0.9 + 2.5 * Math.sqrt(k)) * (0.35 + 0.75 * wave * wave);
          dots[i].setAttribute('r', r.toFixed(2));
          dots[i].setAttribute('fill-opacity', (0.3 + 0.7 * wave).toFixed(3));
        }
        svg.querySelector('[data-rot]')!.setAttribute('transform', `rotate(${(t * 10) % 360} 50 50)`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={id} cx="50" cy="50" r="44" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={accent} />
              <stop offset="0.45" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </radialGradient>
          </defs>
          <g data-rot="" fill={`url(#${id})`}>
            {PTS.map((p, i) => (
              <circle key={i} data-p="" cx={p.x.toFixed(2)} cy={p.y.toFixed(2)} r="1" />
            ))}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const phyllotaxisBloomMeta: LoaderMeta = {
  id: 'phyllotaxis-bloom',
  name: 'Phyllotaxis Bloom',
  category: 'generative',
  renderer: 'svg',
  dimension: '2d',
  description: 'A golden-angle sunflower spiral blooming in waves that ripple outward.',
  tags: ['phyllotaxis', 'golden angle', 'spiral', 'nature'],
  component: PhyllotaxisBloom,
};
