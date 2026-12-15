import { SvgLoader, useUid, clamp, easeInOutCubic, easeInOutQuint, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { q, attrs } from './_utils';

const X0 = 8, W = 84, H = 10, Y = 50 - H / 2, P = 1.25, MIN = 0.2;

/** A pill that shuttles end to end: its head leaps ahead, the tail snaps after, like elastic. */
export function ElasticBar(props: LoaderProps) {
  const id = useUid('ebar');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        const head = easeInOutQuint(clamp(p / 0.78));
        const tail = easeInOutCubic(clamp((p - 0.22) / 0.78));
        let a = tail * (1 - MIN), b = head * (1 - MIN) + MIN;
        let lead = b;
        if (k % 2) { [a, b] = [1 - b, 1 - a]; lead = a; }
        const x = X0 + W * a, wd = W * (b - a);
        for (const el of q(svg, 'bar')) attrs(el, { x, width: wd });
        attrs(q(svg, 'glow')[0], { cx: X0 + W * lead + (k % 2 ? H / 2 : -H / 2), opacity: 0.35 + 0.65 * clamp((head - tail) * 2.5) });
        attrs(q(svg, 'grad')[0], { x1: k % 2 ? 1 : 0, x2: k % 2 ? 0 : 1 });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient data-grad="" id={`${id}-g`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
            <radialGradient id={`${id}-r`}>
              <stop offset="0" stopColor={accent} stopOpacity={0.8} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
            <filter id={`${id}-b`} x="-20%" y="-200%" width="140%" height="500%">
              <feGaussianBlur stdDeviation="2.6" />
            </filter>
          </defs>
          <rect x={X0} y={Y} width={W} height={H} rx={H / 2} fill={color} fillOpacity={0.1} />
          <ellipse data-glow="" cx="50" cy="50" rx="14" ry="11" fill={`url(#${id}-r)`} />
          <rect data-bar="" x="0" y={Y} width="0" height={H} rx={H / 2} fill={accent} fillOpacity={0.55} filter={`url(#${id}-b)`} />
          <rect data-bar="" x="0" y={Y} width="0" height={H} rx={H / 2} fill={`url(#${id}-g)`} />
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
  description: 'A pill shuttles end to end, its head leaping ahead and its tail snapping after like elastic.',
  tags: ['progress', 'bar', 'indeterminate', 'linear'],
  component: ElasticBar,
};
