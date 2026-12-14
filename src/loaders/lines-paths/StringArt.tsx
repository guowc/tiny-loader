import { SvgLoader, useUid, pingPong, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 64;
const R = 42;

/** Modular string art: chords i→i·k sweep through cardioid, nephroid and beyond. */
export function StringArt(props: LoaderProps) {
  const id = useUid('strart');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = 2 + 3 * pingPong(t / 14);
        const rot = t * 0.25;
        const lines = svg.querySelectorAll<SVGLineElement>('[data-ch]');
        for (let i = 0; i < N; i++) {
          const a = rot + (i / N) * TAU;
          const b = rot + ((i * k) / N) * TAU;
          const l = lines[i];
          l.setAttribute('x1', (50 + Math.cos(a) * R).toFixed(2));
          l.setAttribute('y1', (50 + Math.sin(a) * R).toFixed(2));
          l.setAttribute('x2', (50 + Math.cos(b) * R).toFixed(2));
          l.setAttribute('y2', (50 + Math.sin(b) * R).toFixed(2));
        }
        const pins = svg.querySelector('[data-pins]')!;
        pins.setAttribute('transform', `rotate(${((rot * 180) / Math.PI) % 360} 50 50)`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="8" y1="8" x2="92" y2="92">
              <stop offset="0" stopColor={accent} />
              <stop offset="0.5" stopColor={color} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r={R} fill="none" stroke={color} strokeOpacity={0.12} strokeWidth="1" />
          <g strokeWidth="0.9" strokeLinecap="round" stroke={`url(#${id})`}>
            {Array.from({ length: N }, (_, i) => (
              <line key={i} data-ch="" strokeOpacity={0.3 + 0.35 * (0.5 - 0.5 * Math.cos((i / N) * TAU))} />
            ))}
          </g>
          <g data-pins="">
            {Array.from({ length: N / 4 }, (_, i) => {
              const a = (i / (N / 4)) * TAU;
              return <circle key={i} cx={50 + Math.cos(a) * R} cy={50 + Math.sin(a) * R} r="1.3" fill={i % 2 ? color : accent} fillOpacity={0.8} />;
            })}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const stringArtMeta: LoaderMeta = {
  id: 'string-art',
  name: 'String Art',
  category: 'lines-paths',
  renderer: 'svg',
  dimension: '2d',
  description: 'Modular string-art chords sweep through cardioid, nephroid and beyond.',
  tags: ['string-art', 'cardioid', 'chords', 'math', 'lines'],
  component: StringArt,
};
