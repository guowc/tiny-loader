import { SvgLoader, useUid, clamp, fract, noise2, smoothstep, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';

const P = 3.4;
const H = 30;
const OFF = [-19.5, -6.5, 6.5, 19.5];

const easeOutBack = (x: number) => {
  const c1 = 1.5, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/** A resting dot springs open into a glowing pill of live voice bars, then folds back to a dot. */
export function ListeningPill(props: LoaderProps) {
  const grad = useUid('lpg');
  const blur = useUid('lpb');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / P);
        const open = p < 0.6 ? easeOutBack(clamp((p - 0.04) / 0.3)) : 1 - easeInOutCubic(clamp((p - 0.66) / 0.24));
        const W = H + 52 * open;
        svg.querySelectorAll<SVGRectElement>('[data-pill]').forEach((r) => {
          r.setAttribute('x', `${50 - W / 2}`);
          r.setAttribute('width', `${W}`);
        });
        const k = Math.max(0, W - H) / 52;
        const vis = smoothstep(0.35, 0.8, open);
        svg.querySelectorAll<SVGRectElement>('[data-b]').forEach((b, i) => {
          const lv = clamp(0.5 + 0.9 * noise2(t * 3.1 + i * 1.9, i * 7.3), 0.12, 1);
          const hh = 5 + 15 * lv * vis;
          b.setAttribute('x', `${50 + OFF[i] * k - 2.25}`);
          b.setAttribute('y', `${50 - hh / 2}`);
          b.setAttribute('height', `${hh}`);
          b.setAttribute('opacity', `${vis}`);
        });
        const breathe = 0.5 + 0.5 * Math.sin(t * 5);
        const dot = svg.querySelector('[data-dot]')!;
        dot.setAttribute('r', `${(4.5 + 1.2 * breathe) * (1 - vis)}`);
        svg.querySelector('[data-glow]')!.setAttribute('opacity', `${0.45 + 0.4 * open}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={grad} x1="0" x2="1">
              <stop offset="0" stopColor={accent} stopOpacity="0.55" />
              <stop offset="0.5" stopColor={accent} stopOpacity="0.2" />
              <stop offset="1" stopColor={accent} stopOpacity="0.55" />
            </linearGradient>
            <filter id={blur} x="-50%" y="-100%" width="200%" height="300%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          <rect data-pill="" data-glow="" y={50 - H / 2} height={H} rx={H / 2} fill={accent} filter={`url(#${blur})`} />
          <rect data-pill="" y={50 - H / 2} height={H} rx={H / 2} fill={`url(#${grad})`} stroke={color} strokeWidth="2.6" />
          {OFF.map((_, i) => (
            <rect key={i} data-b="" width="4.5" rx="2.25" fill={color} />
          ))}
          <circle data-dot="" cx="50" cy="50" fill={color} />
        </>
      )}
    </SvgLoader>
  );
}

export const listeningPillMeta: LoaderMeta = {
  id: 'listening-pill',
  name: 'Listening Pill',
  category: 'waves-voice',
  renderer: 'svg',
  dimension: '2d',
  description: 'A resting dot springs open into a pill of live voice bars, then folds back.',
  tags: ['pill', 'island', 'voice', 'morph', 'assistant'],
  component: ListeningPill,
};
