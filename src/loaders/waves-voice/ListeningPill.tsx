import { SvgLoader, useUid, clamp, fract, noise2, smoothstep, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';

const P = 3.4;
const H = 30;
const OFF = [-19.5, -6.5, 6.5, 19.5];

const easeOutBack = (x: number) => {
  const c1 = 1.5, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/** A glossy resting bead springs open into a glass pill of live voice bars, then folds back to a bead. */
export function ListeningPill(props: LoaderProps) {
  const shade = useUid('lps');
  const rim = useUid('lpr');
  const spec = useUid('lph');
  const bar = useUid('lpb');
  const blur = useUid('lpf');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / P);
        const open = p < 0.6 ? easeOutBack(clamp((p - 0.04) / 0.3)) : 1 - easeInOutCubic(clamp((p - 0.66) / 0.24));
        const breathe = 0.5 + 0.5 * Math.sin(t * 5);
        const vis = smoothstep(0.35, 0.8, open);
        // closed: a slightly smaller breathing bead; open: the full pill
        const hh0 = H * (0.72 + 0.28 * clamp(open * 2) + 0.04 * breathe * (1 - vis));
        const W = hh0 + 52 * open;
        const y = 50 - hh0 / 2;
        svg.querySelectorAll<SVGRectElement>('[data-pill]').forEach((r) => {
          r.setAttribute('x', `${50 - W / 2}`);
          r.setAttribute('width', `${W}`);
          r.setAttribute('y', `${y}`);
          r.setAttribute('height', `${hh0}`);
          r.setAttribute('rx', `${hh0 / 2}`);
        });
        const sp = svg.querySelector('[data-spec]')!;
        const sw = Math.max(0, W - hh0 * 0.9);
        sp.setAttribute('x', `${50 - sw / 2}`);
        sp.setAttribute('width', `${sw}`);
        sp.setAttribute('y', `${y + hh0 * 0.1}`);
        sp.setAttribute('height', `${hh0 * 0.24}`);
        sp.setAttribute('rx', `${hh0 * 0.12}`);
        sp.setAttribute('opacity', `${clamp((sw - 4) / 12)}`);
        const k = Math.max(0, W - hh0) / 52;
        svg.querySelectorAll<SVGRectElement>('[data-b]').forEach((b, i) => {
          const lv = clamp(0.5 + 0.9 * noise2(t * 3.1 + i * 1.9, i * 7.3), 0.12, 1);
          const bh = 5 + 15 * lv * vis;
          b.setAttribute('x', `${50 + OFF[i] * k - 2.4}`);
          b.setAttribute('y', `${50 - bh / 2}`);
          b.setAttribute('height', `${bh}`);
          b.setAttribute('opacity', `${vis}`);
        });
        svg.querySelector('[data-glow]')!.setAttribute('opacity', `${0.4 + 0.35 * open + 0.15 * breathe}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={shade} x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.4" />
              <stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="1" stopColor="#000000" stopOpacity="0.38" />
            </linearGradient>
            <linearGradient id={rim} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id={spec} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.25" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="0.75" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={bar} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor={color} />
            </linearGradient>
            <filter id={blur} x="-50%" y="-100%" width="200%" height="300%">
              <feGaussianBlur stdDeviation="4.5" />
            </filter>
          </defs>
          <rect data-pill="" data-glow="" fill={accent} filter={`url(#${blur})`} />
          <rect data-pill="" fill={accent} />
          <rect data-pill="" fill={`url(#${shade})`} />
          <rect data-spec="" fill={`url(#${spec})`} />
          <rect data-pill="" fill="none" stroke={`url(#${rim})`} strokeWidth="1.4" />
          {OFF.map((_, i) => (
            <rect key={i} data-b="" width="4.8" rx="2.4" fill={`url(#${bar})`} />
          ))}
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
  description: 'A glossy bead springs open into a glass pill of live voice bars, then folds back.',
  tags: ['pill', 'island', 'voice', 'morph', 'glossy'],
  component: ListeningPill,
};
