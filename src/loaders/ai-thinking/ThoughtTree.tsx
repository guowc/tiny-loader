import { SvgLoader, clamp, fract, smoothstep, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';
import { qa } from './_utils';

const LY = [16, 38, 60, 82];
const LX = [[50], [30, 70], [19, 41, 59, 81], [13, 25, 35, 47, 53, 65, 75, 87]];
type Node = { l: number; i: number; x: number; y: number };
const NODES: Node[] = LX.flatMap((xs, l) => xs.map((x, i) => ({ l, i, x, y: LY[l] })));
const nid = (l: number, i: number) => NODES.findIndex((n) => n.l === l && n.i === i);
const EDGES = NODES.filter((n) => n.l < 3).flatMap((n) => [0, 1].map((c) => [nid(n.l, n.i), nid(n.l + 1, n.i * 2 + c)] as const));
const cubic = (a: Node, b: Node, u: number) => {
  const ym = (a.y + b.y) / 2;
  const v = 1 - u;
  return [v * v * v * a.x + 3 * v * v * u * a.x + 3 * v * u * u * b.x + u * u * u * b.x, v * v * v * a.y + 3 * v * v * u * ym + 3 * v * u * u * ym + u * u * u * b.y];
};
const edgeD = (a: Node, b: Node) => `M${a.x} ${a.y} C${a.x} ${(a.y + b.y) / 2} ${b.x} ${(a.y + b.y) / 2} ${b.x} ${b.y}`;
const LEAVES = [5, 2, 6, 1];
const P = 2.6;

/** A chain-of-thought dot hops down a branching tree, lighting the path it reasons along. */
export function ThoughtTree(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const cyc = Math.floor(t / P), p = fract(t / P);
        const leaf = LEAVES[((cyc % LEAVES.length) + LEAVES.length) % LEAVES.length];
        const path = [0, 1, 2, 3].map((l) => nid(l, leaf >> (3 - l)));
        const fade = 1 - smoothstep(0.8, 0.97, p);
        const hops = [0, 1, 2].map((k) => easeInOutCubic(clamp((p - 0.06 - k * 0.22) / 0.18)));
        const hl = qa<SVGPathElement>(svg, '[data-hl]');
        EDGES.forEach(([a, b], k) => {
          const h = path.indexOf(a);
          const on = h >= 0 && h < 3 && path[h + 1] === b ? hops[h] : 0;
          hl[k].setAttribute('stroke-dashoffset', (1 - on).toFixed(3));
          hl[k].setAttribute('stroke-opacity', (0.9 * fade).toFixed(3));
        });
        const nodes = qa<SVGCircleElement>(svg, '[data-n]');
        NODES.forEach((_, i) => {
          const h = path.indexOf(i);
          const lit = h === 0 ? clamp(p / 0.06) : h > 0 ? smoothstep(0.85, 1, hops[h - 1]) : 0;
          nodes[i].setAttribute('fill-opacity', (0.28 + 0.72 * lit * fade).toFixed(3));
        });
        // dot
        let k = hops.findIndex((v) => v < 1);
        if (k < 0) k = 2;
        const [x, y] = cubic(NODES[path[k]], NODES[path[k + 1]], hops[k]);
        const dot = qa(svg, '[data-dot]');
        const da = clamp(p / 0.05) * fade;
        dot.forEach((d) => {
          d.setAttribute('cx', x.toFixed(2));
          d.setAttribute('cy', y.toFixed(2));
        });
        dot[0].setAttribute('opacity', (da * 0.55).toFixed(3));
        dot[1].setAttribute('opacity', da.toFixed(3));
        const ring = qa(svg, '[data-ring]')[0];
        const rp = clamp((p - 0.72) / 0.25);
        const ln = NODES[path[3]];
        ring.setAttribute('cx', `${ln.x}`);
        ring.setAttribute('cy', `${ln.y}`);
        ring.setAttribute('r', (3 + rp * 8).toFixed(2));
        ring.setAttribute('stroke-opacity', (rp > 0 ? (1 - rp) * 0.8 : 0).toFixed(3));
      }}
    >
      {({ color, accent }) => (
        <>
          {EDGES.map(([a, b], k) => (
            <path key={`e${k}`} d={edgeD(NODES[a], NODES[b])} fill="none" stroke={color} strokeOpacity={0.14} strokeWidth={1.2} />
          ))}
          {EDGES.map(([a, b], k) => (
            <path key={`h${k}`} data-hl="" d={edgeD(NODES[a], NODES[b])} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} fill="none" stroke={accent} strokeWidth={1.8} strokeLinecap="round" />
          ))}
          {NODES.map((n, i) => (
            <circle key={i} data-n="" cx={n.x} cy={n.y} r={n.l === 0 ? 3 : 2.4} fill={color} fillOpacity={0.28} />
          ))}
          <circle data-ring="" r={3} fill="none" stroke={accent} strokeWidth={1.2} strokeOpacity={0} />
          <circle data-dot="" r={6.5} fill={accent} fillOpacity={0.3} opacity={0} />
          <circle data-dot="" r={3.2} fill={accent} opacity={0} />
        </>
      )}
    </SvgLoader>
  );
}

export const thoughtTreeMeta: LoaderMeta = {
  id: 'thought-tree',
  name: 'Thought Tree',
  category: 'ai-thinking',
  renderer: 'svg',
  dimension: '2d',
  description: 'A chain-of-thought dot hops down a branching tree, lighting a new path each pass.',
  tags: ['tree', 'reasoning', 'branching', 'chain-of-thought'],
  component: ThoughtTree,
};
