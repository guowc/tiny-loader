import { SvgLoader, clamp, fract, smoothstep, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';
import { qa } from './_utils';

const PTS = [
  [46, 19], [75, 27], [83, 54], [68, 79], [40, 81], [20, 63], [23, 35], [50, 50], [65, 59], [37, 61], [61, 37],
];
/** [from, to, start] — edges grow outward from the centre node in waves. */
const EDGES: [number, number, number][] = [
  [7, 10, 0.04], [7, 9, 0.08], [7, 8, 0.12],
  [10, 0, 0.22], [10, 1, 0.25], [9, 5, 0.27], [9, 4, 0.3], [8, 2, 0.32], [8, 3, 0.35],
  [0, 6, 0.45], [1, 2, 0.48], [4, 3, 0.51],
];
const DUR = 0.14;
const P = 4;

/** Embedding points drift in place while constellation lines draw outward from a seed node, then dissolve. */
export function EmbeddingConstellation(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / P);
        const fade = 1 - smoothstep(0.78, 0.96, p);
        const pos = PTS.map(([x, y], i) => [x + 1.6 * Math.sin(t * 0.9 + i * 1.7), y + 1.6 * Math.cos(t * 0.75 + i * 2.3)]);
        const reach = PTS.map(() => 0);
        reach[7] = clamp(p / 0.04);
        const lines = qa<SVGLineElement>(svg, '[data-e]');
        EDGES.forEach(([a, b, s], k) => {
          const g = easeInOutCubic(clamp((p - s) / DUR));
          reach[b] = Math.max(reach[b], smoothstep(0.85, 1, g));
          const l = lines[k];
          l.setAttribute('x1', pos[a][0].toFixed(2));
          l.setAttribute('y1', pos[a][1].toFixed(2));
          l.setAttribute('x2', pos[b][0].toFixed(2));
          l.setAttribute('y2', pos[b][1].toFixed(2));
          l.setAttribute('stroke-dashoffset', (1 - g).toFixed(3));
          l.setAttribute('stroke-opacity', (0.55 * fade).toFixed(3));
        });
        const nodes = qa<SVGCircleElement>(svg, '[data-n]');
        const halos = qa<SVGCircleElement>(svg, '[data-hl]');
        PTS.forEach((_, i) => {
          const r = reach[i] * fade;
          nodes[i].setAttribute('cx', pos[i][0].toFixed(2));
          nodes[i].setAttribute('cy', pos[i][1].toFixed(2));
          nodes[i].setAttribute('r', (2 + 1.1 * r + (i === 7 ? 0.8 : 0)).toFixed(2));
          nodes[i].setAttribute('fill-opacity', (0.3 + 0.7 * r).toFixed(3));
          halos[i].setAttribute('cx', pos[i][0].toFixed(2));
          halos[i].setAttribute('cy', pos[i][1].toFixed(2));
          halos[i].setAttribute('opacity', (0.5 * r).toFixed(3));
        });
      }}
    >
      {({ color, accent }) => (
        <>
          {EDGES.map((_, k) => (
            <line key={k} data-e="" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} stroke={color} strokeOpacity={0} strokeWidth={1.1} strokeLinecap="round" />
          ))}
          {PTS.map((_, i) => (
            <circle key={`h${i}`} data-hl="" r={6} fill={accent} fillOpacity={0.35} opacity={0} />
          ))}
          {PTS.map((_, i) => (
            <circle key={i} data-n="" r={2} fill={i === 7 ? accent : color} fillOpacity={0.3} />
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const embeddingConstellationMeta: LoaderMeta = {
  id: 'embedding-constellation',
  name: 'Embedding Constellation',
  category: 'ai-thinking',
  renderer: 'svg',
  dimension: '2d',
  description: 'Drifting embedding points link up into a constellation that grows from a seed node.',
  tags: ['embedding', 'constellation', 'graph', 'lines'],
  component: EmbeddingConstellation,
};
