import { SvgLoader, useUid, clamp, easeInOutCubic, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { arc, attrs, q } from './_utils';

const R = 37, SW = 9, P = 1.9;

/** A dot blooms both ways into a closed ring, then the ring opens and drains to the opposite pole. */
export function MirrorArc(props: LoaderProps) {
  const glow = useUid('mirror-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        const pole = k * 0.5 + t * 0.04; // alternate poles, slow drift
        const grow = easeInOutCubic(clamp(p / 0.46));
        const drain = easeInOutCubic(clamp((p - 0.54) / 0.46));
        let c: number, len: number;
        if (p < 0.5) { c = pole; len = grow; }
        else { c = pole + 0.5; len = 1 - drain; }
        for (const el of q(svg, 'a')) arc(el, c - len / 2, len);
        const x = clamp((p - 0.44) / 0.3);
        const s = 1 + 0.06 * Math.sin(2 * Math.PI * x) * Math.exp(-2.5 * x);
        attrs(q(svg, 'g')[0], { transform: `translate(50 50) scale(${s.toFixed(4)}) translate(-50 -50)` });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          <circle cx="50" cy="50" r={R} fill="none" stroke={color} strokeOpacity={0.08} strokeWidth={SW} />
          <g data-g="">
            <circle data-a="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={accent} strokeOpacity={0.7} strokeWidth={SW + 2} strokeLinecap="round" filter={`url(#${glow})`} />
            <circle data-a="" cx="50" cy="50" r={R} pathLength={100} transform="rotate(-90 50 50)" fill="none" stroke={color} strokeWidth={SW} strokeLinecap="round" />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const mirrorArcMeta: LoaderMeta = {
  id: 'mirror-arc',
  name: 'Mirror Arc',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'A dot blooms both ways into a closed ring, pops, then drains away to the opposite pole.',
  tags: ['spinner', 'symmetric', 'bloom', 'ring'],
  component: MirrorArc,
};
