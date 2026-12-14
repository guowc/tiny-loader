import { SvgLoader, useUid, fract, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { qa } from './_utils';

/** A message skeleton — avatar, title and paragraph — with a diagonal light sheen gliding across. */
export function SkeletonShimmer(props: LoaderProps) {
  const cid = useUid('sk-c');
  const gid = useUid('sk-g');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / 1.9);
        const x = -60 + easeInOutSine(p) * 170;
        qa(svg, '[data-g]')[0].setAttribute('gradientTransform', `translate(${x.toFixed(2)} 0) rotate(18 50 50)`);
        qa(svg, '[data-base]')[0].setAttribute('fill-opacity', (0.13 + 0.03 * Math.sin(t * Math.PI)).toFixed(3));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <clipPath id={cid}>
              <circle cx="27" cy="32" r="9" />
              <rect x="41" y="25" width="40" height="6" rx="3" />
              <rect x="41" y="35" width="24" height="5" rx="2.5" />
              <rect x="18" y="52" width="64" height="5" rx="2.5" />
              <rect x="18" y="62" width="58" height="5" rx="2.5" />
              <rect x="18" y="72" width="38" height="5" rx="2.5" />
            </clipPath>
            <linearGradient id={gid} data-g="" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="40" y2="0">
              <stop offset="0" stopColor={color} stopOpacity={0} />
              <stop offset="0.45" stopColor={color} stopOpacity={0.32} />
              <stop offset="0.55" stopColor={accent} stopOpacity={0.4} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          <g clipPath={`url(#${cid})`}>
            <rect data-base="" x="0" y="0" width="100" height="100" fill={color} fillOpacity={0.14} />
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
  description: 'A message skeleton with a diagonal light sheen gliding across it.',
  tags: ['skeleton', 'shimmer', 'placeholder', 'paragraph'],
  component: SkeletonShimmer,
};
