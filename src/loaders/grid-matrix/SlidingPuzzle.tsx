import { SvgLoader, useUid, mix, clamp, rng, type LoaderMeta, type LoaderProps } from '../../lib';
import { backOut } from './_utils';

const N = 3;
const STEP = 27, TILE = 24;
const ORIGIN = 50 - ((N - 1) * STEP) / 2;
const MOVE = 0.4; // seconds per move (incl. a short settle)
const MOVES = 14;

type Frame = { pos: number[]; mover: number; from: number; to: number };

/** Precompute a seeded random walk of the blank, then its exact reverse, so the board returns home. */
const PLAN: Frame[] = (() => {
  const rand = rng(11);
  const pos = Array.from({ length: N * N - 1 }, (_, k) => k); // tile k at cell pos[k]; blank at cell 8
  let blank = N * N - 1;
  let prevBlank = -1;
  const fwd: { tile: number; from: number; to: number }[] = [];
  for (let m = 0; m < MOVES; m++) {
    const bx = blank % N, by = Math.floor(blank / N);
    const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .map(([dx, dy]) => [bx + dx, by + dy])
      .filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N)
      .map(([x, y]) => y * N + x)
      .filter((c) => c !== prevBlank);
    const cell = opts[Math.floor(rand() * opts.length)];
    const tile = pos.indexOf(cell);
    fwd.push({ tile, from: cell, to: blank });
    pos[tile] = blank;
    prevBlank = blank;
    blank = cell;
  }
  const seq = [...fwd, ...fwd.slice().reverse().map((s) => ({ tile: s.tile, from: s.to, to: s.from }))];
  const cur = Array.from({ length: N * N - 1 }, (_, k) => k);
  return seq.map((s) => {
    const f = { pos: cur.slice(), mover: s.tile, from: s.from, to: s.to };
    cur[s.tile] = s.to;
    return f;
  });
})();

/** Tile tone: an ordered ramp from bright to dim so the shuffle reads; opaque so the shading layers sit on a solid body. */
const toneA = (k: number) => 0.38 + (0.62 * (N * N - 2 - k)) / (N * N - 2);

const xy = (c: number) => [ORIGIN + (c % N) * STEP, ORIGIN + Math.floor(c / N) * STEP];

/** A 3×3 sliding puzzle shuffles itself tile by tile, then unshuffles back to order. */
export function SlidingPuzzle(props: LoaderProps) {
  const gid = useUid('spz');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const s = t / MOVE;
        const idx = ((Math.floor(s) % PLAN.length) + PLAN.length) % PLAN.length;
        const f = s - Math.floor(s);
        const e = backOut(clamp(f / 0.7), 1.6);
        const fr = PLAN[idx];
        const tiles = svg.querySelectorAll<SVGGElement>('[data-t]');
        tiles.forEach((g, k) => {
          let x: number, y: number;
          if (k === fr.mover) {
            const [ax, ay] = xy(fr.from), [bx, by] = xy(fr.to);
            x = ax + (bx - ax) * e;
            y = ay + (by - ay) * e;
          } else [x, y] = xy(fr.pos[k]);
          const hl = k === fr.mover ? Math.sin(Math.PI * clamp(f / 0.95)) : 0;
          g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(1 + 0.07 * hl).toFixed(3)})`);
          if (k === fr.mover) {
            const gl = svg.querySelector('[data-glow]')!;
            gl.setAttribute('cx', x.toFixed(2));
            gl.setAttribute('cy', y.toFixed(2));
            gl.setAttribute('opacity', (0.35 + 0.65 * hl).toFixed(3));
          }
          (g.querySelector('[data-acc]') as SVGRectElement).setAttribute('fill-opacity', (hl * 0.95).toFixed(3));
          (g.firstChild as SVGRectElement).setAttribute('transform', `translate(0 ${(1.6 + 2.2 * hl).toFixed(2)})`);
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={gid}>
              <stop offset="0" stopColor={accent} stopOpacity={0.55} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
            <linearGradient id={`${gid}s`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity={0.26} />
              <stop offset="0.5" stopColor="#000" stopOpacity={0.04} />
              <stop offset="1" stopColor="#000" stopOpacity={0.36} />
            </linearGradient>
            <linearGradient id={`${gid}g`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity={0.6} />
              <stop offset="0.1" stopColor="#fff" stopOpacity={0.28} />
              <stop offset="0.48" stopColor="#fff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id={`${gid}a`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={mix(accent, '#ffffff', 0.4)} />
              <stop offset="0.55" stopColor={accent} />
              <stop offset="1" stopColor={mix(accent, '#000000', 0.35)} />
            </linearGradient>
            <linearGradient id={`${gid}w`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity={0.35} />
              <stop offset="0.25" stopColor="#000" stopOpacity={0} />
            </linearGradient>
          </defs>
          <circle data-glow="" r="24" fill={`url(#${gid})`} opacity={0} />
          <rect x={ORIGIN - STEP / 2 - 1.5} y={ORIGIN - STEP / 2 - 1.5} width={STEP * N + 3} height={STEP * N + 3} rx="9" fill={color} fillOpacity={0.1} />
          <rect x={ORIGIN - STEP / 2 - 1.5} y={ORIGIN - STEP / 2 - 1.5} width={STEP * N + 3} height={STEP * N + 3} rx="9" fill={`url(#${gid}w)`} />
          {Array.from({ length: N * N - 1 }, (_, k) => {
            const [x, y] = xy(k);
            return (
              <g key={k} data-t="" transform={`translate(${x} ${y})`}>
                <rect x={-TILE / 2 + 1} y={-TILE / 2} width={TILE - 2} height={TILE} rx="5" fill="#000" fillOpacity={0.3} />
                <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx="5" fill="#101016" />
                <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx="5" fill={color} fillOpacity={toneA(k)} />
                <rect data-acc="" x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx="5" fill={`url(#${gid}a)`} fillOpacity={0} />
                <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx="5" fill={`url(#${gid}s)`} />
                <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx="5" fill={`url(#${gid}g)`} />
              </g>
            );
          })}
        </>
      )}
    </SvgLoader>
  );
}

export const slidingPuzzleMeta: LoaderMeta = {
  id: 'grid-sliding-puzzle',
  name: 'Sliding Puzzle',
  category: 'grid-matrix',
  renderer: 'svg',
  dimension: '2d',
  description: 'A 3×3 sliding puzzle shuffles itself tile by tile, then slides back into order.',
  tags: ['puzzle', 'sliding', 'tiles', 'shuffle', 'grid'],
  component: SlidingPuzzle,
};
