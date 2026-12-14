import { SvgLoader, useUid, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { bump, qa, SANS } from './_utils';

/** "Thinking" with a soft highlight sweeping through it and a trailing three-dot pulse. */
export function ShimmerText(props: LoaderProps) {
  const gid = useUid('shim');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / 1.7);
        // sweep from left of text to beyond the dots
        const x = -22 + p * 124;
        qa(svg, '[data-g]')[0].setAttribute('gradientTransform', `translate(${x.toFixed(2)} 0)`);
        qa<SVGCircleElement>(svg, '[data-d]').forEach((d, i) => {
          const b = bump(fract(t / 1.2 - i * 0.18) - 0.3, 0.3);
          d.setAttribute('fill-opacity', (0.3 + 0.7 * b).toFixed(3));
          d.setAttribute('cy', (54.6 - b * 1.6).toFixed(2));
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={gid} data-g="" gradientUnits="userSpaceOnUse" x1="-30" y1="0" x2="30" y2="0">
              <stop offset="0" stopColor={color} stopOpacity={0.38} />
              <stop offset="0.38" stopColor={color} stopOpacity={0.38} />
              <stop offset="0.5" stopColor={accent} stopOpacity={1} />
              <stop offset="0.56" stopColor={color} stopOpacity={1} />
              <stop offset="0.68" stopColor={color} stopOpacity={0.38} />
              <stop offset="1" stopColor={color} stopOpacity={0.38} />
            </linearGradient>
          </defs>
          <text x="9" y="56" fontFamily={SANS} fontSize="16.5" fontWeight={550} letterSpacing="0.2" fill={`url(#${gid})`} textLength="64" lengthAdjust="spacingAndGlyphs">
            Thinking
          </text>
          {[0, 1, 2].map((i) => (
            <circle key={i} data-d="" cx={78 + i * 5.2} cy={55.5} r={1.7} fill={color} fillOpacity={0.3} />
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const shimmerTextMeta: LoaderMeta = {
  id: 'shimmer-text',
  name: 'Shimmer Text',
  category: 'text-typing',
  renderer: 'svg',
  dimension: '2d',
  description: 'A soft highlight sweeps through the word "Thinking" with a trailing dot pulse.',
  tags: ['text', 'shimmer', 'thinking', 'gradient'],
  component: ShimmerText,
};
