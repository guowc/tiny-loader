import { SvgLoader, useUid, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 6;
const CELL = 13, GAP = 2.4;
const ORIGIN = 50 - (N * CELL + (N - 1) * GAP) / 2;
const SPEED = 7.5; // cells per second
const LEN = 11;

// Hamiltonian cycle over the 6×6 grid: across the top, serpentine through columns 1-5, back up column 0.
const PATH: [number, number][] = (() => {
  const p: [number, number][] = [];
  for (let x = 0; x < N; x++) p.push([x, 0]);
  for (let y = 1; y < N; y++) {
    const xs = y % 2 ? [5, 4, 3, 2, 1] : [1, 2, 3, 4, 5];
    for (const x of xs) p.push([x, y]);
  }
  for (let y = N - 1; y >= 1; y--) p.push([0, y]);
  return p;
})();
const pos = (i: number) => ORIGIN + i * (CELL + GAP);

/** A pixel snake glides along a closed path that visits every cell of a 6×6 grid. */
export function GridSnake(props: LoaderProps) {
  const total = PATH.length;
  const gid = useUid('gsnake');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const head = (((t * SPEED) % total) + total) % total; // t can dip slightly below 0 on the first frame
        const cells = svg.querySelectorAll<SVGRectElement>('[data-c]');
        PATH.forEach((_, i) => {
          const d = (head - i + total) % total; // how far behind the head this cell is
          let a = 0;
          if (d > total - 1) a = (d - (total - 1)) * 0.6; // cell just ahead begins to light
          else if (d < LEN) a = (1 - d / LEN) ** 1.6;
          const el = cells[i];
          el.setAttribute('fill-opacity', (0.07 + 0.93 * a).toFixed(3));
          (el.nextSibling as SVGRectElement).setAttribute('fill-opacity', (Math.max(0, 1 - d / 3.5) * (d <= total - 1 ? 1 : 0)).toFixed(3));
        });
        // continuous head marker between cell centers
        const i0 = Math.floor(head), f = head - i0;
        const [x0, y0] = PATH[i0 % total], [x1, y1] = PATH[(i0 + 1) % total];
        const hx = pos(x0 + (x1 - x0) * f) + CELL / 2, hy = pos(y0 + (y1 - y0) * f) + CELL / 2;
        const glow = svg.querySelector('[data-glow]')!;
        glow.setAttribute('cx', hx.toFixed(2));
        glow.setAttribute('cy', hy.toFixed(2));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={gid}>
              <stop offset="0" stopColor={accent} stopOpacity={0.55} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle data-glow="" r="16" fill={`url(#${gid})`} />
          {PATH.map(([x, y], i) => (
            <g key={i}>
              <rect data-c="" x={pos(x)} y={pos(y)} width={CELL} height={CELL} rx="3" fill={color} fillOpacity={0.07} />
              <rect x={pos(x)} y={pos(y)} width={CELL} height={CELL} rx="3" fill={accent} fillOpacity={0} />
            </g>
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const gridSnakeMeta: LoaderMeta = {
  id: 'grid-pixel-snake',
  name: 'Pixel Snake',
  category: 'grid-matrix',
  renderer: 'svg',
  dimension: '2d',
  description: 'A glowing pixel snake glides along a closed path that visits every cell of a 6×6 grid.',
  tags: ['snake', 'pixel', 'path', 'grid', 'retro'],
  component: GridSnake,
};
