import { SvgLoader, clamp, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { bump, qa } from './_utils';

const N = 7;
const GAP = 1.6;
const SIZE = 72;
const CELL = (SIZE - GAP * (N - 1)) / N;
const O = (100 - SIZE) / 2;

/** A causal attention heatmap: each query row lights up in turn and its focus slides across the keys. */
export function AttentionMatrix(props: LoaderProps) {
  const cells: { i: number; j: number }[] = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cells.push({ i, j });
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const base = qa<SVGRectElement>(svg, '[data-b]');
        const hot = qa<SVGRectElement>(svg, '[data-h]');
        const sweep = fract(t / 2.8) * (N + 3) - 1.5; // active query row, wraps off-grid
        for (let i = 0; i < N; i++) {
          const act = Math.max(bump(sweep - i, 1.6), bump(sweep - (N + 3) - i, 1.6), bump(sweep + (N + 3) - i, 1.6));
          // focus position across allowed keys (0..i)
          const f = i * (0.5 + 0.5 * Math.sin(t * 1.1 + i * 0.9));
          let sum = 0;
          const ws: number[] = [];
          for (let j = 0; j <= i; j++) {
            const v = Math.exp(-((j - f) ** 2) / 1.1) + 0.08;
            ws.push(v);
            sum += v;
          }
          for (let j = 0; j < N; j++) {
            const k = i * N + j;
            if (j > i) {
              base[k].setAttribute('fill-opacity', '0.05');
              hot[k].setAttribute('fill-opacity', '0');
              continue;
            }
            const w = clamp((ws[j] / sum) * (1 + i * 0.35));
            const v = w * (0.35 + 0.65 * act);
            base[k].setAttribute('fill-opacity', (0.1 + 0.35 * v).toFixed(3));
            hot[k].setAttribute('fill-opacity', clamp(Math.sqrt(v) * act * 1.15).toFixed(3));
          }
        }
      }}
    >
      {({ color, accent }) => (
        <>
          {cells.map(({ i, j }) => (
            <rect key={`b${i}-${j}`} data-b="" x={O + j * (CELL + GAP)} y={O + i * (CELL + GAP)} width={CELL} height={CELL} rx={CELL * 0.28} fill={color} fillOpacity={0.1} />
          ))}
          {cells.map(({ i, j }) => (
            <rect key={`h${i}-${j}`} data-h="" x={O + j * (CELL + GAP)} y={O + i * (CELL + GAP)} width={CELL} height={CELL} rx={CELL * 0.28} fill={accent} fillOpacity={0} />
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const attentionMatrixMeta: LoaderMeta = {
  id: 'attention-matrix',
  name: 'Attention Matrix',
  category: 'ai-thinking',
  renderer: 'svg',
  dimension: '2d',
  description: 'A causal attention heatmap whose focus sweeps row by row across the keys.',
  tags: ['attention', 'transformer', 'heatmap', 'grid'],
  component: AttentionMatrix,
};
