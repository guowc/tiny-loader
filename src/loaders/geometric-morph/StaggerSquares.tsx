import { SvgLoader, useUid, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack, win, nodes, attrs } from './_utils';

const BEAT = 1.0;
const SIZES = [66, 44, 22];
const DELAY = [0, 0.1, 0.2];

/** Three nested squares whip a quarter turn in a staggered cascade, each overshooting into place. */
export function StaggerSquares(props: LoaderProps) {
  const glow = useUid('stsq-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const b = t / BEAT;
        const k = Math.floor(b);
        const p = fract(b);
        const sq = nodes(svg, 's');
        const gl = nodes(svg, 'g');
        SIZES.forEach((_, i) => {
          const e = easeOutBack(win(p, DELAY[i], 0.55), 2.1);
          const rot = (k + e) * 90 * (i === 1 ? -1 : 1);
          const pulse = 1 + 0.05 * Math.sin(Math.PI * win(p, DELAY[i], 0.55));
          const tr = `rotate(${rot.toFixed(3)} 50 50) translate(50 50) scale(${pulse.toFixed(4)}) translate(-50 -50)`;
          attrs(sq[i], { transform: tr });
          if (gl[i]) attrs(gl[i], { transform: tr });
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          <g filter={`url(#${glow})`}>
            <rect data-g="" x={50 - SIZES[2] / 2} y={50 - SIZES[2] / 2} width={SIZES[2]} height={SIZES[2]} rx="4" fill={accent} opacity="0.85" />
          </g>
          <rect data-s="" x={50 - SIZES[0] / 2} y={50 - SIZES[0] / 2} width={SIZES[0]} height={SIZES[0]} rx="9" fill="none" stroke={color} strokeWidth="3.2" />
          <rect data-s="" x={50 - SIZES[1] / 2} y={50 - SIZES[1] / 2} width={SIZES[1]} height={SIZES[1]} rx="6.5" fill="none" stroke={color} strokeOpacity="0.55" strokeWidth="3" />
          <rect data-s="" x={50 - SIZES[2] / 2} y={50 - SIZES[2] / 2} width={SIZES[2]} height={SIZES[2]} rx="4" fill={accent} />
        </>
      )}
    </SvgLoader>
  );
}

export const staggerSquaresMeta: LoaderMeta = {
  id: 'geo-stagger-squares',
  name: 'Stagger Squares',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'Three nested squares whip quarter turns in a staggered cascade, each overshooting into place.',
  tags: ['squares', 'nested', 'stagger', 'rotate'],
  component: StaggerSquares,
};
