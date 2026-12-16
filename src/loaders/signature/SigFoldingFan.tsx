import { SvgLoader, useUid, clamp, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, nodes, win } from './_utils';
import { MatDefs, url, useMat } from './_mat';

/** Underdamped step response: leaves at rest, overshoots ~18%, settles smoothly by p = 1. */
const settle = (p: number) => {
  if (p >= 1) return 1;
  const a = 6, w = 11;
  return 1 - Math.exp(-a * p) * (Math.cos(w * p) + (a / w) * Math.sin(w * p));
};

const CYCLE = 3.0;
const N = 8; // ribs
const PX = 50, PY = 68; // pivot
const R1 = 13, R2 = 42;
const SPAN = 160; // degrees when fully open
const CLOSED = 34;

const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [PX + r * Math.cos(a), PY + r * Math.sin(a)];
};
const f = (n: number) => n.toFixed(2);

/** A bold folding fan snaps open with a rippling spring, holds, then folds shut again. */
export function SigFoldingFan(props: LoaderProps) {
  const glow = useUid('ff-glow');
  const halo = useUid('ff-halo');
  const m = useMat('ff');
  const fan = useUid('ff-fan');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = (t % CYCLE) / CYCLE;
        const ribs = nodes(svg, 'r');
        const pleats = nodes(svg, 'p');
        const pglow = nodes(svg, 'pg');
        const pshade = nodes(svg, 'ps');
        const angs: number[] = [];
        let openAll = 0;
        for (let i = 0; i < N; i++) {
          const u = i / (N - 1) - 0.5; // -0.5..0.5
          // open: outer ribs lead slightly (ripple outward); close: eased fold
          const d = Math.abs(u) * 0.06;
          const o = settle(win(p, 0.0 + (0.5 - Math.abs(u)) * 0.06, 0.48));
          const c = easeInOutCubic(win(p, 0.66 + d, 0.24));
          const open = o * (1 - c);
          if (i === 0) openAll = open;
          const span = CLOSED + (SPAN - CLOSED) * open;
          angs.push(-90 + u * span);
        }
        // the whole fan sways gently through the cycle
        const sway = 4 * Math.sin(Math.PI * 2 * p);
        attrs(nodes(svg, 'all')[0], { transform: `rotate(${f(sway)} ${PX} ${PY})` });
        for (let i = 0; i < N; i++) {
          const [x1, y1] = pt(R1 * 0.2, angs[i]);
          const [x2, y2] = pt(R2 + 1.5, angs[i]);
          attrs(ribs[i], { x1, y1, x2, y2 });
        }
        // shimmer travels across the pleats once open
        const sh = win(p, 0.3, 0.32);
        for (let i = 0; i < N - 1; i++) {
          const a = angs[i], b = angs[i + 1];
          const [ax, ay] = pt(R1, a), [bx, by] = pt(R2, a), [cx, cy] = pt(R2, b), [dx, dy] = pt(R1, b);
          const d = `M${f(ax)} ${f(ay)} L${f(bx)} ${f(by)} A${R2} ${R2} 0 0 1 ${f(cx)} ${f(cy)} L${f(dx)} ${f(dy)} A${R1} ${R1} 0 0 0 ${f(ax)} ${f(ay)} Z`;
          const mid = (i + 0.5) / (N - 1);
          const hit = Math.exp(-Math.pow((mid - (sh * 1.4 - 0.2)) / 0.16, 2)) * (sh > 0 && sh < 1 ? 1 : 0);
          attrs(pleats[i], { d, 'fill-opacity': (i % 2 ? 0.34 : 0.62) + 0.38 * hit });
          attrs(pglow[i], { d, opacity: 0.25 + 0.75 * hit });
          // each pleat is a fold: alternate faces catch / lose the key light
          attrs(pshade[i], { d, fill: i % 2 ? '#000' : '#fff', 'fill-opacity': i % 2 ? 0.22 : 0.1 + 0.25 * hit });
        }
        const [ex1, ey1] = pt(R2, angs[0]);
        const [ex2, ey2] = pt(R2, angs[N - 1]);
        const big = angs[N - 1] - angs[0] > 180 ? 1 : 0;
        const ed = `M${f(ex1)} ${f(ey1)} A${R2} ${R2} 0 ${big} 1 ${f(ex2)} ${f(ey2)}`;
        attrs(nodes(svg, 'edge')[0], { d: ed });
        attrs(nodes(svg, 'edge2')[0], { d: ed, transform: 'translate(-0.4 -0.9)' });
        nodes(svg, 'ps2').forEach((el, i) => el.setAttribute('d', pleats[i].getAttribute('d') ?? ''));
        attrs(nodes(svg, 'h')[0], { opacity: 0.2 + 0.8 * clamp(openAll) });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
            <radialGradient id={halo} cx="50%" cy="68%" r="50%">
              <stop offset="0" stopColor={accent} stopOpacity="0.3" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <MatDefs m={m} drop={2} />
          <radialGradient id={fan} cx={PX} cy={PY} r={R2} gradientUnits="userSpaceOnUse">
            <stop offset="0.3" stopColor="#000" stopOpacity="0.45" />
            <stop offset="0.62" stopColor="#000" stopOpacity="0" />
            <stop offset="0.9" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.3" />
          </radialGradient>
          <rect data-h="" x="0" y="10" width="100" height="80" fill={`url(#${halo})`} />
          <g filter={url(m.drop)}>
          <g data-all="">
            <g filter={`url(#${glow})`}>
              {Array.from({ length: N - 1 }, (_, i) => <path key={i} data-pg="" fill={accent} />)}
            </g>
            {Array.from({ length: N - 1 }, (_, i) => (
              <path key={i} data-p="" fill={accent} stroke={accent} strokeWidth="0.6" strokeLinejoin="round" />
            ))}
            {Array.from({ length: N - 1 }, (_, i) => <path key={i} data-ps="" />)}
            {Array.from({ length: N - 1 }, (_, i) => <path key={i} data-ps2="" fill={`url(#${fan})`} />)}
            <g stroke={color} strokeWidth="2.2" strokeLinecap="round">
              {Array.from({ length: N }, (_, i) => <line key={i} data-r="" />)}
            </g>
            <path data-edge="" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
            <path data-edge2="" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1" strokeLinecap="round" />
            <circle cx={PX} cy={PY} r="4" fill={color} />
            <circle cx={PX} cy={PY} r="4" fill={url(m.sphere)} />
            <ellipse cx={PX - 1.3} cy={PY - 1.5} rx="1.4" ry="1" fill={url(m.hl)} />
          </g>
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const sigFoldingFanMeta: LoaderMeta = {
  id: 'sig-folding-fan',
  name: 'Folding Fan',
  category: 'signature',
  renderer: 'svg',
  dimension: '2d',
  description: 'A bold folding fan springs open with a rippling overshoot, shimmers, then folds shut.',
  tags: ['fan', 'spring', 'unfold', 'pleats'],
  component: SigFoldingFan,
};
