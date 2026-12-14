import { SvgLoader, useUid, clamp, easeInOutCubic, easeInOutQuint, fract, smoothstep, type LoaderMeta, type LoaderProps } from '../../lib';

const X0 = 10, W = 80;

/** Bar span [tail, head] in 0..1 track units for phase p; head and tail ease independently. */
function span(p: number, lag: number, reach: number) {
  const head = easeInOutQuint(clamp(p / (1 - lag)));
  const tail = easeInOutCubic(clamp((p - lag) / (1 - lag)));
  return [-reach + (1 + 2 * reach) * tail, -reach + (1 + 2 * reach) * head] as const;
}

/** Horizontal indeterminate bar whose head and tail ease independently, stretching like elastic. */
export function ElasticBar(props: LoaderProps) {
  const id = useUid('ebar');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const sets: [number, number, number][] = [
          [fract(t / 2.1), 0.3, 0.35],
          [fract(t / 2.1 + 0.55), 0.18, 0.12],
        ];
        sets.forEach(([p, lag, reach], k) => {
          const [a, b] = span(p, lag, reach);
          const len = b - a;
          const th = 5.2 + 2 * clamp((len - 0.1) / 0.5); // thicker when stretched
          const bar = svg.querySelector(`[data-bar="${k}"]`)!;
          bar.setAttribute('x', `${X0 + W * a}`);
          bar.setAttribute('width', `${Math.max(0.01, W * len)}`);
          bar.setAttribute('y', `${50 - th / 2}`);
          bar.setAttribute('height', `${th}`);
          bar.setAttribute('rx', `${th / 2}`);
          if (k === 0) {
            const glow = svg.querySelector('[data-glow]')!;
            const inside = smoothstep(-0.02, 0.06, b) * smoothstep(1.02, 0.94, b);
            glow.setAttribute('cx', `${X0 + W * b - 3}`);
            glow.setAttribute('opacity', `${inside * clamp(len * 3) * 0.9}`);
          }
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <clipPath id={`${id}-c`}>
              <rect x={X0} y="42" width={W} height="16" rx="3.6" />
            </clipPath>
            <linearGradient id={`${id}-g`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor={accent} stopOpacity={0.4} />
              <stop offset="0.6" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
            <radialGradient id={`${id}-r`}>
              <stop offset="0" stopColor={accent} stopOpacity={0.75} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={X0} y="46.4" width={W} height="7.2" rx="3.6" fill={color} fillOpacity={0.1} />
          <ellipse data-glow="" cx="50" cy="50" rx="11" ry="8" fill={`url(#${id}-r)`} opacity="0" />
          <g clipPath={`url(#${id}-c)`}>
            <rect data-bar="0" x="0" y="47" width="0" height="6" rx="3" fill={`url(#${id}-g)`} />
            <rect data-bar="1" x="0" y="47" width="0" height="6" rx="3" fill={color} fillOpacity={0.55} />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const elasticBarMeta: LoaderMeta = {
  id: 'elastic-bar',
  name: 'Elastic Bar',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'An indeterminate progress bar whose head and tail ease apart and snap together.',
  tags: ['progress', 'bar', 'indeterminate', 'linear'],
  component: ElasticBar,
};
