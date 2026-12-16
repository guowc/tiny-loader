import { SvgLoader, useUid, fract, smoothstep, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack, qa } from './_utils';

const star = (r: number, k = 0.17) => {
  const c = r * k;
  return `M0 ${-r} C${c} ${-c * 1.4} ${c * 1.4} ${-c} ${r} 0 C${c * 1.4} ${c} ${c} ${c * 1.4} 0 ${r} C${-c} ${c * 1.4} ${-c * 1.4} ${c} ${-r} 0 C${-c * 1.4} ${-c} ${-c} ${-c * 1.4} 0 ${-r}Z`;
};
const P = 2.0;

/** A Gemini-like four-point spark that springs through quarter turns and kicks off one small twin spark. */
export function SparkStar(props: LoaderProps) {
  const gid = useUid('spk-g');
  const fid = useUid('spk-f');
  const lid = useUid('spk-l');
  const did = useUid('spk-d');
  const rid = useUid('spk-r');
  const tid = useUid('spk-t');
  const sid = useUid('spk-s');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const n = Math.floor(t / P), p = fract(t / P);
        // springy quarter turn: anticipation squash, then overshooting rotation
        const q = easeOutBack(smoothstep(0.12, 0.62, p), 2.2);
        const rot = (n + q) * 90;
        const squash = Math.sin(Math.PI * smoothstep(0.02, 0.4, p));
        const land = Math.sin(Math.PI * smoothstep(0.38, 0.8, p));
        const s = 1 - 0.2 * squash * (p < 0.4 ? 1 : 0) + 0.07 * land;
        qa(svg, '[data-main]').forEach((m) => m.setAttribute('transform', `translate(50 52) rotate(${rot.toFixed(2)}) scale(${s.toFixed(4)})`));
        qa(svg, '[data-glow]')[0].setAttribute('opacity', (0.32 + 0.5 * land).toFixed(3));
        qa(svg, '[data-grad]')[0].setAttribute('gradientTransform', `rotate(${(-rot * 0.5).toFixed(2)} 0.5 0.5)`);
        // material gradients are counter-rotated so the light source stays fixed at top-left
        qa(svg, '[data-fix]').forEach((g) => g.setAttribute('gradientTransform', `rotate(${(-rot).toFixed(2)})`));
        qa(svg, '[data-shadow]')[0].setAttribute('transform', `translate(50 ${(85 + 1.5 * squash).toFixed(2)}) scale(${(s * (1 - 0.12 * land)).toFixed(4)} 1)`);
        // twin spark: born as the turn lands, drifts out, fades
        const u = smoothstep(0.42, 1, p);
        const pop = easeOutBack(smoothstep(0.42, 0.7, p), 2.6);
        const sc = 0.32 * pop * (1 - 0.6 * smoothstep(0.75, 1, p));
        const x = 69 + 11 * u, y = 31 - 11 * u;
        const tw = qa(svg, '[data-tw]')[0];
        tw.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(-rot * 1.5).toFixed(2)}) scale(${sc.toFixed(4)})`);
        tw.setAttribute('opacity', (1 - smoothstep(0.72, 1, p)).toFixed(3));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={gid} data-grad="" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={accent} />
              <stop offset="0.55" stopColor={color} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
            <filter id={fid} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            {/* fixed top-left light: specular bloom */}
            <radialGradient id={lid} data-fix="" gradientUnits="userSpaceOnUse" cx="-9" cy="-11" r="21">
              <stop offset="0" stopColor="#fff" stopOpacity={0.75} />
              <stop offset="0.45" stopColor="#fff" stopOpacity={0.22} />
              <stop offset="1" stopColor="#fff" stopOpacity={0} />
            </radialGradient>
            {/* shade toward bottom-right */}
            <linearGradient id={did} data-fix="" gradientUnits="userSpaceOnUse" x1="-14" y1="-14" x2="24" y2="24">
              <stop offset="0" stopColor="#000" stopOpacity={0} />
              <stop offset="0.5" stopColor="#000" stopOpacity={0.08} />
              <stop offset="1" stopColor="#000" stopOpacity={0.42} />
            </linearGradient>
            {/* rim: bright lit edge, dark shadow edge */}
            <linearGradient id={rid} data-fix="" gradientUnits="userSpaceOnUse" x1="-22" y1="-22" x2="22" y2="22">
              <stop offset="0" stopColor="#fff" stopOpacity={0.85} />
              <stop offset="0.42" stopColor="#fff" stopOpacity={0} />
              <stop offset="0.7" stopColor="#000" stopOpacity={0} />
              <stop offset="1" stopColor="#000" stopOpacity={0.35} />
            </linearGradient>
            <radialGradient id={tid} cx="0.4" cy="0.38" r="0.6">
              <stop offset="0" stopColor="#fff" stopOpacity={0.9} />
              <stop offset="0.5" stopColor={accent} />
              <stop offset="1" stopColor={accent} />
            </radialGradient>
            <radialGradient id={sid}>
              <stop offset="0" stopColor="#000" stopOpacity={0.4} />
              <stop offset="1" stopColor="#000" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse data-shadow="" cx="0" cy="0" rx="20" ry="3.2" fill={`url(#${sid})`} />
          <g data-glow="" opacity={0.4}>
            <path data-main="" d={star(31)} fill={accent} filter={`url(#${fid})`} />
          </g>
          <path data-main="" d={star(31)} fill={`url(#${gid})`} />
          <path data-main="" d={star(31)} fill={`url(#${did})`} />
          <path data-main="" d={star(31)} fill={`url(#${lid})`} />
          <path data-main="" d={star(31)} fill="none" stroke={`url(#${rid})`} strokeWidth={1.6} strokeLinejoin="round" />
          <path data-tw="" d={star(31)} fill={`url(#${tid})`} opacity={0} />
        </>
      )}
    </SvgLoader>
  );
}

export const sparkStarMeta: LoaderMeta = {
  id: 'spark-star',
  name: 'Spark Star',
  category: 'ai-thinking',
  renderer: 'svg',
  dimension: '2d',
  description: 'A four-point spark springs through quarter turns, kicking off a small twin spark.',
  tags: ['sparkle', 'star', 'gemini', 'spring'],
  component: SparkStar,
};
