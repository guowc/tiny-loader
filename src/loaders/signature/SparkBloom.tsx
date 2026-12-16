import { SvgLoader, useUid, fract, clamp, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, easeOutBack, nodes, win } from './_utils';
import { MatDefs, url, useMat } from './_mat';

const P = 2.8;
const N = 128;

/** Superellipse outline: n = 1 is a circle, larger n pinches it into a concave 4-point sparkle. */
function sparkle(cx: number, cy: number, R: number, n: number, rot: number) {
  const cr = Math.cos(rot), sr = Math.sin(rot);
  let d = '';
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    const x = R * Math.sign(c) * Math.pow(Math.abs(c), n);
    const y = R * Math.sign(s) * Math.pow(Math.abs(s), n);
    d += `${i ? 'L' : 'M'}${(cx + x * cr - y * sr).toFixed(2)} ${(cy + x * sr + y * cr).toFixed(2)}`;
  }
  return d + 'Z';
}

/** A soft orb pinches into a gradient four-point sparkle with a lens flare, then melts back. */
export function SparkBloom(props: LoaderProps) {
  const fill = useUid('spb-fill');
  const shine = useUid('spb-shine');
  const blur = useUid('spb-blur');
  const halo = useUid('spb-halo');
  const m = useMat('spb');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        const up = easeOutBack(win(p, 0.16, 0.3), 1.9);
        const down = easeInOutCubic(win(p, 0.64, 0.32));
        const m = p < 0.5 ? up : 1 - down;
        const breathe = Math.sin(p * Math.PI * 2) * 0.6;
        const R = 18 + breathe * (1 - clamp(m)) + 20 * m;
        const n = 1 + 3.2 * Math.max(0, m);
        const rot = (k + easeInOutCubic(win(p, 0.1, 0.86))) * (Math.PI / 2);
        const d = sparkle(50, 50, R, n, rot);
        for (const el of nodes(svg, 'sh')) el.setAttribute('d', d);
        // flare: a short bell right after the pinch lands
        const fl = Math.exp(-Math.pow((p - 0.42) / 0.09, 2));
        attrs(nodes(svg, 'gl')[0], { 'fill-opacity': 0.35 + 0.45 * clamp(m) + 0.2 * fl });
        attrs(nodes(svg, 'ha')[0], { r: 30 + 8 * clamp(m) + 6 * fl, opacity: 0.45 + 0.25 * clamp(m) + 0.3 * fl });
        const sx = nodes(svg, 'fx')[0];
        attrs(sx, { rx: 8 + 38 * fl, ry: 1.6 + 0.8 * fl, opacity: fl * 0.9 });
        attrs(nodes(svg, 'fy')[0], { rx: 1.6 + 0.8 * fl, ry: 6 + 24 * fl, opacity: fl * 0.7 });
        // glossy hotspot rides the upper-left lobe; floor shadow tightens as it blooms
        attrs(nodes(svg, 'sp')[0], { cx: 50 - R * 0.28, cy: 50 - R * 0.3, rx: 3 + R * 0.12, ry: 2 + R * 0.08 });
        attrs(nodes(svg, 'fs')[0], { rx: 10 + R * 0.45, opacity: 0.75 - 0.25 * clamp(m) });
        attrs(nodes(svg, 'gn')[0], { r: 1 + 3.2 * fl + 1.2 * clamp(m), opacity: 0.4 + 0.6 * Math.max(fl, clamp(m) * 0.6) });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={fill} x1="20" y1="18" x2="82" y2="84" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={color} />
              <stop offset="0.55" stopColor={accent} />
              <stop offset="1" stopColor={accent} stopOpacity="0.85" />
            </linearGradient>
            <radialGradient id={shine} cx="44" cy="42" r="26" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.08" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={m.drop + 'f'}>
              <stop offset="0" stopColor="#000" stopOpacity="0.55" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
            <MatDefs m={m} />
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity="0.45" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <filter id={blur} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          <ellipse data-fs="" cx="50" cy="90" rx="18" ry="3.2" fill={`url(#${m.drop}f)`} />
          <circle data-ha="" cx="50" cy="50" r="30" fill={`url(#${halo})`} />
          <path data-sh="" data-gl="" fill={accent} filter={`url(#${blur})`} />
          <ellipse data-fx="" cx="50" cy="50" fill={accent} filter={`url(#${blur})`} />
          <ellipse data-fy="" cx="50" cy="50" fill={accent} filter={`url(#${blur})`} />
          <path data-sh="" fill={`url(#${fill})`} filter={url(m.drop)} />
          <path data-sh="" fill={url(m.shade)} />
          <path data-sh="" fill={`url(#${shine})`} />
          <path data-sh="" fill="none" stroke={url(m.rim)} strokeWidth="1.3" strokeLinejoin="round" />
          <ellipse data-sp="" cx="40" cy="40" rx="4" ry="2.5" fill={url(m.hl)} />
          <circle data-gn="" cx="50" cy="50" r="2" fill="#fff" />
        </>
      )}
    </SvgLoader>
  );
}

export const sparkBloomMeta: LoaderMeta = {
  id: 'sig-spark-bloom',
  name: 'Spark Bloom',
  category: 'signature',
  renderer: 'svg',
  dimension: '2d',
  description: 'A soft orb pinches into a gradient four-point sparkle with a lens flare, then melts back.',
  tags: ['sparkle', 'orb', 'morph', 'flare', 'ai'],
  component: SparkBloom,
};
