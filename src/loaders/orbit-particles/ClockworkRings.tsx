import { SvgLoader, easeInOutQuint, clamp, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const STEP = 0.9; // seconds per tick
const RINGS = [
  { r: 12, n: 4, dir: 1, delay: 0 },
  { r: 24, n: 8, dir: -1, delay: 0.1 },
  { r: 36, n: 12, dir: 1, delay: 0.2 },
];

/** Satellites on concentric rings tick forward one slot at a time, counter-rotating like meshed gears. */
export function ClockworkRings(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        RINGS.forEach((ring, i) => {
          const tt = t / STEP - ring.delay;
          const k = Math.floor(tt);
          const p = easeInOutQuint(clamp((tt - k) / 0.7));
          const deg = ((ring.dir * (k + p) * 360) / ring.n) % 360;
          svg.querySelector(`[data-r="${i}"]`)!.setAttribute('transform', `rotate(${deg} 50 50)`);
          // the arc between ticks glows while moving
          const moving = Math.sin(Math.PI * clamp((tt - k) / 0.7));
          svg.querySelector(`[data-glow="${i}"]`)!.setAttribute('opacity', `${0.25 + 0.75 * moving}`);
        });
        const all = RINGS.map((r) => clamp((t / STEP - r.delay) % 1 / 0.7));
        const rest = all.every((v) => v >= 1) ? 1 : 0;
        const hub = svg.querySelector('[data-hub]')!;
        hub.setAttribute('r', `${3 + rest * 0.6}`);
      }}
    >
      {({ color, accent }) => (
        <>
          {RINGS.map((ring, i) => (
            <circle key={`c${i}`} cx="50" cy="50" r={ring.r} fill="none" stroke={color} strokeOpacity="0.09" strokeWidth="1" />
          ))}
          {RINGS.map((ring, i) => (
            <g key={i} data-r={i}>
              {Array.from({ length: ring.n }, (_, j) => {
                const a = (j / ring.n) * TAU - Math.PI / 2;
                const x = 50 + Math.cos(a) * ring.r, y = 50 + Math.sin(a) * ring.r;
                if (j === 0)
                  return (
                    <g key={j} data-glow={i}>
                      <circle cx={x} cy={y} r={6.5} fill={accent} fillOpacity="0.22" />
                      <circle cx={x} cy={y} r={3.4} fill={accent} />
                    </g>
                  );
                return <circle key={j} cx={x} cy={y} r={2.2 - i * 0.3} fill={color} fillOpacity={0.55 - i * 0.1} />;
              })}
            </g>
          ))}
          <circle data-hub="" cx="50" cy="50" r="3" fill={color} />
        </>
      )}
    </SvgLoader>
  );
}

export const clockworkRingsMeta: LoaderMeta = {
  id: 'clockwork-rings',
  name: 'Clockwork Rings',
  category: 'orbit-particles',
  renderer: 'svg',
  dimension: '2d',
  description: 'Satellites on concentric rings tick forward in staggered, counter-rotating steps.',
  tags: ['clockwork', 'gears', 'rings', 'satellites', 'tick'],
  component: ClockworkRings,
};
