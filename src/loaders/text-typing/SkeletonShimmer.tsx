import { SvgLoader, useUid, fract, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { qa } from './_utils';

const Bars = ({ fill }: { fill?: string }) => (
  <>
    <rect x="41" y="25" width="38" height="8" rx="4" fill={fill} />
    <rect x="41" y="36.5" width="22" height="6" rx="3" fill={fill} />
    <rect x="15" y="52" width="70" height="8" rx="4" fill={fill} />
    <rect x="15" y="64.5" width="62" height="8" rx="4" fill={fill} />
    <rect x="15" y="77" width="40" height="8" rx="4" fill={fill} />
  </>
);

/** A glass message card with an avatar, title and paragraph skeleton; a glowing diagonal sheen glides across. */
export function SkeletonShimmer(props: LoaderProps) {
  const cid = useUid('sk-c');
  const gid = useUid('sk-g');
  const fid = useUid('sk-f');
  const bid = useUid('sk-b');
  const aid = useUid('sk-a');
  const kid = useUid('sk-k');
  const rid = useUid('sk-r');
  const sid = useUid('sk-s');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / 2);
        const x = -70 + easeInOutSine(p) * 190;
        qa(svg, '[data-g]')[0].setAttribute('gradientTransform', `translate(${x.toFixed(2)} 0) rotate(20 50 50)`);
        // the card rim catches the sheen as it passes
        const near = Math.max(0, 1 - Math.abs(x + 22 - 50) / 70);
        qa(svg, '[data-rim]')[0].setAttribute('stroke-opacity', (0.55 + 0.45 * near).toFixed(3));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <clipPath id={cid}>
              <circle cx="25" cy="32" r="10" />
              <Bars />
            </clipPath>
            <linearGradient id={gid} data-g="" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="44" y2="0">
              <stop offset="0" stopColor={color} stopOpacity={0} />
              <stop offset="0.4" stopColor={color} stopOpacity={0.4} />
              <stop offset="0.55" stopColor={accent} stopOpacity={0.85} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </linearGradient>
            <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <filter id={sid} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.2" />
            </filter>
            {/* placeholder bars: lit top, deeper bottom */}
            <linearGradient id={bid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity={0.3} />
              <stop offset="1" stopColor={color} stopOpacity={0.13} />
            </linearGradient>
            <radialGradient id={aid} cx="0.36" cy="0.32" r="0.75">
              <stop offset="0" stopColor={color} stopOpacity={0.42} />
              <stop offset="1" stopColor={color} stopOpacity={0.1} />
            </radialGradient>
            {/* glass card body + rim light */}
            <linearGradient id={kid} x1="0" y1="0" x2="0.35" y2="1">
              <stop offset="0" stopColor={color} stopOpacity={0.1} />
              <stop offset="1" stopColor={accent} stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id={rid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity={0.4} />
              <stop offset="0.45" stopColor="#fff" stopOpacity={0.04} />
              <stop offset="1" stopColor={color} stopOpacity={0.1} />
            </linearGradient>
          </defs>
          {/* card: drop shadow, glass body, rim */}
          <rect x="9" y="17" width="82" height="76" rx="13" fill="#000" opacity={0.4} filter={`url(#${sid})`} />
          <rect x="7" y="12" width="86" height="80" rx="13" fill={`url(#${kid})`} />
          <rect data-rim="" x="7.6" y="12.6" width="84.8" height="78.8" rx="12.4" fill="none" stroke={`url(#${rid})`} strokeWidth={1.2} />
          {/* placeholders */}
          <circle cx="25" cy="32" r="10" fill={`url(#${aid})`} />
          <Bars fill={`url(#${bid})`} />
          {/* glow layer: blurred copy of the sheen inside the shapes */}
          <g filter={`url(#${fid})`} opacity={0.55}>
            <g clipPath={`url(#${cid})`}>
              <rect x="-100" y="-50" width="300" height="200" fill={`url(#${gid})`} />
            </g>
          </g>
          <g clipPath={`url(#${cid})`}>
            <rect x="-100" y="-50" width="300" height="200" fill={`url(#${gid})`} />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const skeletonShimmerMeta: LoaderMeta = {
  id: 'skeleton-shimmer',
  name: 'Skeleton Shimmer',
  category: 'text-typing',
  renderer: 'svg',
  dimension: '2d',
  description: 'A glass message card skeleton with a glowing diagonal sheen gliding across it.',
  tags: ['skeleton', 'shimmer', 'placeholder', 'paragraph', 'card'],
  component: SkeletonShimmer,
};
