import { SvgLoader, useUid, fract, lerp, clamp, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';
import { backOut } from './_utils';

const PERIOD = 1.6;
const CELL = 22, GAP = 7;
const ORIGIN = 50 - (3 * CELL + 2 * GAP) / 2;
const RISE = 0.24, FALL = 0.34;

/** 0 → pops past 1 → settles → eases back to 0, within the first RISE+FALL of a cycle. */
const swell = (q: number) => {
  if (q < RISE) return backOut(q / RISE, 2.2);
  if (q < RISE + FALL) return 1 - easeInOutCubic((q - RISE) / FALL);
  return 0;
};

/** A 3×3 grid of dots that pop into glowing rounded squares as a diagonal wave sweeps through. */
export function GridDiagonalWave(props: LoaderProps) {
  const gid = useUid('gdw');
  const cells = Array.from({ length: 9 }, (_, k) => [k % 3, Math.floor(k / 3)] as const);
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const rects = svg.querySelectorAll<SVGRectElement>('[data-c]');
        const glows = svg.querySelectorAll<SVGCircleElement>('[data-gl]');
        rects.forEach((r, k) => {
          const [i, j] = cells[k];
          const v = swell(fract(t / PERIOD - (i + j) * 0.09));
          const vc = clamp(v);
          const s = lerp(10, CELL, v);
          const cx = ORIGIN + i * (CELL + GAP) + CELL / 2, cy = ORIGIN + j * (CELL + GAP) + CELL / 2;
          const acc = r.nextSibling as SVGRectElement;
          for (const el of [r, acc]) {
            el.setAttribute('x', (cx - s / 2).toFixed(2));
            el.setAttribute('y', (cy - s / 2).toFixed(2));
            el.setAttribute('width', s.toFixed(2));
            el.setAttribute('height', s.toFixed(2));
            el.setAttribute('rx', lerp(s / 2, 5.5, vc).toFixed(2));
          }
          r.setAttribute('opacity', (0.32 + 0.68 * vc).toFixed(3));
          acc.setAttribute('opacity', (vc * vc * 0.95).toFixed(3));
          glows[k].setAttribute('opacity', (vc * 0.9).toFixed(3));
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={gid}>
              <stop offset="0" stopColor={accent} stopOpacity={0.5} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          {cells.map(([i, j], k) => (
            <circle key={k} data-gl="" cx={ORIGIN + i * (CELL + GAP) + CELL / 2} cy={ORIGIN + j * (CELL + GAP) + CELL / 2} r={CELL * 0.95} fill={`url(#${gid})`} opacity={0} />
          ))}
          {cells.map(([i, j], k) => (
            <g key={k}>
              <rect data-c="" x={ORIGIN + i * (CELL + GAP)} y={ORIGIN + j * (CELL + GAP)} width={CELL} height={CELL} fill={color} />
              <rect fill={accent} opacity={0} />
            </g>
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const gridDiagonalWaveMeta: LoaderMeta = {
  id: 'grid-diagonal-wave',
  name: 'Diagonal Wave',
  category: 'grid-matrix',
  renderer: 'svg',
  dimension: '2d',
  description: 'A 3×3 grid of dots that pop into glowing rounded squares as a diagonal wave sweeps through.',
  tags: ['grid', 'dots', 'wave', 'diagonal', '3x3'],
  component: GridDiagonalWave,
};
