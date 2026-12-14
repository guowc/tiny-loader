import { SvgLoader, fract, lerp, type LoaderMeta, type LoaderProps } from '../../lib';
import { bump } from './_utils';

const PERIOD = 1.5;
const CELL = 22, GAP = 7;
const ORIGIN = 50 - (3 * CELL + 2 * GAP) / 2;

/** A 3×3 grid of dots that swell into rounded squares as a diagonal wave sweeps across. */
export function GridDiagonalWave(props: LoaderProps) {
  const cells = Array.from({ length: 9 }, (_, k) => [k % 3, Math.floor(k / 3)] as const);
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        svg.querySelectorAll<SVGRectElement>('[data-c]').forEach((r, k) => {
          const [i, j] = cells[k];
          const v = bump(fract(t / PERIOD - (i + j) * 0.1), 0.56);
          const s = lerp(9, CELL, v);
          const cx = ORIGIN + i * (CELL + GAP) + CELL / 2, cy = ORIGIN + j * (CELL + GAP) + CELL / 2;
          r.setAttribute('x', (cx - s / 2).toFixed(2));
          r.setAttribute('y', (cy - s / 2).toFixed(2));
          r.setAttribute('width', s.toFixed(2));
          r.setAttribute('height', s.toFixed(2));
          r.setAttribute('rx', lerp(s / 2, 5.5, v).toFixed(2));
          r.setAttribute('opacity', (0.3 + 0.7 * v).toFixed(3));
          (r.nextSibling as SVGRectElement).setAttribute('opacity', (v * v * 0.95).toFixed(3));
          for (const a of ['x', 'y', 'width', 'height', 'rx']) (r.nextSibling as SVGRectElement).setAttribute(a, r.getAttribute(a)!);
        });
      }}
    >
      {({ color, accent }) => (
        <>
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
  description: 'A 3×3 grid of dots that swell into rounded squares as a diagonal wave sweeps through.',
  tags: ['grid', 'dots', 'wave', 'diagonal', '3x3'],
  component: GridDiagonalWave,
};
