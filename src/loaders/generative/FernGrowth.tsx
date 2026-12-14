import { SvgLoader, useUid, clamp, easeInOutSine, fract, smoothstep, type LoaderMeta, type LoaderProps } from '../../lib';

const BUCKETS = 22;

/** Expand the L-system, turtle-draw it, and bucket segments by distance from the root. */
function buildFern() {
  let s = 'X';
  const rules: Record<string, string> = { X: 'F+[[X]-X]-F[-FX]+X', F: 'FF' };
  for (let i = 0; i < 5; i++) s = s.replace(/[XF]/g, (c) => rules[c]);
  const ang = (25 * Math.PI) / 180;
  type St = { x: number; y: number; a: number; d: number };
  let cur: St = { x: 0, y: 0, a: -Math.PI / 2 + 0.42, d: 0 };
  const stack: St[] = [];
  const segs: [number, number, number, number, number][] = [];
  for (const c of s) {
    if (c === 'F') {
      const nx = cur.x + Math.cos(cur.a), ny = cur.y + Math.sin(cur.a);
      segs.push([cur.x, cur.y, nx, ny, cur.d]);
      cur = { x: nx, y: ny, a: cur.a, d: cur.d + 1 };
    } else if (c === '+') cur = { ...cur, a: cur.a + ang };
    else if (c === '-') cur = { ...cur, a: cur.a - ang };
    else if (c === '[') stack.push(cur);
    else if (c === ']') cur = stack.pop()!;
  }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, dmax = 0;
  for (const [a, b, c, d, e] of segs) {
    x0 = Math.min(x0, a, c); x1 = Math.max(x1, a, c); y0 = Math.min(y0, b, d); y1 = Math.max(y1, b, d); dmax = Math.max(dmax, e);
  }
  const sc = 80 / Math.max(x1 - x0, y1 - y0);
  const ox = 50 - ((x0 + x1) / 2) * sc, oy = 50 - ((y0 + y1) / 2) * sc;
  const paths = Array.from({ length: BUCKETS }, () => [] as string[]);
  for (const [a, b, c, d, e] of segs) {
    const k = Math.min(BUCKETS - 1, Math.floor((e / (dmax + 1)) * BUCKETS));
    paths[k].push(`M${(a * sc + ox).toFixed(1)} ${(b * sc + oy).toFixed(1)}L${(c * sc + ox).toFixed(1)} ${(d * sc + oy).toFixed(1)}`);
  }
  return { paths: paths.map((p) => p.join('')), root: [ox, oy] as const };
}
const FERN = buildFern();

/** An L-system fern unfurls from its root outward, sways, then dissolves and regrows. */
export function FernGrowth(props: LoaderProps) {
  const id = useUid('fern');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / 6);
        const g = easeInOutSine(clamp(p / 0.55)) * (BUCKETS + 2);
        const fade = 1 - smoothstep(0.8, 0.97, p);
        const ps = svg.querySelectorAll('[data-b]');
        for (let k = 0; k < BUCKETS; k++) ps[k].setAttribute('stroke-opacity', (clamp(g - k) * fade).toFixed(3));
        svg.querySelector('[data-sway]')!.setAttribute('transform', `rotate(${(Math.sin(t * 1.1) * 2.2).toFixed(2)} ${FERN.root[0]} ${FERN.root[1]})`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor={color} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
          </defs>
          <g data-sway="" stroke={`url(#${id})`} strokeLinecap="round" fill="none">
            {FERN.paths.map((d, k) => (
              <path key={k} data-b="" d={d} strokeWidth={(1.9 - (k / BUCKETS) * 1.1).toFixed(2)} strokeOpacity={0} />
            ))}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const fernGrowthMeta: LoaderMeta = {
  id: 'fern-growth',
  name: 'Fern Growth',
  category: 'generative',
  renderer: 'svg',
  dimension: '2d',
  description: 'An L-system fern unfurls from its root outward, sways, then dissolves and regrows.',
  tags: ['l-system', 'fern', 'growth', 'botanical'],
  component: FernGrowth,
};
