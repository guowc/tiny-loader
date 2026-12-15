import { SvgLoader, useUid, fract, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { qa } from './_utils';

const SHAPES = (
  <>
    <circle cx="25" cy="30" r="10" />
    <rect x="41" y="23" width="38" height="8" rx="4" />
    <rect x="41" y="34.5" width="22" height="6" rx="3" />
    <rect x="15" y="51" width="70" height="8" rx="4" />
    <rect x="15" y="64" width="62" height="8" rx="4" />
    <rect x="15" y="77" width="40" height="8" rx="4" />
  </>
);

/** A message skeleton — avatar, title and paragraph — with a glowing diagonal sheen gliding across. */
export function SkeletonShimmer(props: LoaderProps) {
  const cid = useUid('sk-c');
  const gid = useUid('sk-g');
  const fid = useUid('sk-f');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / 2);
        const x = -70 + easeInOutSine(p) * 190;
        qa(svg, '[data-g]')[0].setAttribute('gradientTransform', `translate(${x.toFixed(2)} 0) rotate(20 50 50)`);
        qa(svg, '[data-base]')[0].setAttribute('fill-opacity', (0.17 + 0.03 * Math.sin(p * Math.PI * 2)).toFixed(3));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <clipPath id={cid}>{SHAPES}</clipPath>
            <linearGradient id={gid} data-g="" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="44" y2="0">
              <stop offset="0" stopColor={color} stopOpacity={0} />
              <stop offset="0.4" stopColor={color} stopOpacity={0.4} />
              <stop offset="0.55" stopColor={accent} stopOpacity={0.85} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </linearGradient>
            <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          {/* glow layer: blurred copy of the sheen inside the shapes */}
          <g filter={`url(#${fid})`} opacity={0.55}>
            <g clipPath={`url(#${cid})`}>
              <rect x="-100" y="-50" width="300" height="200" fill={`url(#${gid})`} />
            </g>
          </g>
          <g clipPath={`url(#${cid})`}>
            <rect data-base="" x="0" y="0" width="100" height="100" fill={color} fillOpacity={0.17} />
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
  description: 'A message skeleton with a glowing diagonal sheen gliding across it.',
  tags: ['skeleton', 'shimmer', 'placeholder', 'paragraph'],
  component: SkeletonShimmer,
};
