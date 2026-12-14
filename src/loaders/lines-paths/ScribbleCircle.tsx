import { SvgLoader, easeInOutCubic, clamp, fract, rng, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const PERIOD = 2.4;

/** Build a hand-drawn, slightly overshooting circle for cycle `k` (deterministic). */
function scribble(k: number, pass: number) {
  const r = rng(k * 7919 + pass * 31 + 3);
  const start = r() * TAU;
  const turns = 1.12 + r() * 0.12;
  const ex = 1 + (r() - 0.5) * 0.12, ey = 1 + (r() - 0.5) * 0.12;
  const tilt = r() * TAU;
  const a1 = r() * TAU, a2 = r() * TAU;
  const n = 60;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = start + u * turns * TAU;
    // radius drifts inward over the stroke, plus low-frequency wobble
    const R = 36 * (1.02 - 0.08 * u) + 1.6 * Math.sin(a * 2 + a1) + 0.9 * Math.sin(a * 3 + a2) + pass * 1.6;
    const x0 = Math.cos(a) * R * ex, y0 = Math.sin(a) * R * ey;
    const x = 50 + x0 * Math.cos(tilt) - y0 * Math.sin(tilt);
    const y = 50 + x0 * Math.sin(tilt) + y0 * Math.cos(tilt);
    d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}

/** A hand-drawn pen circle scribbles itself in, then erases; each loop is a new stroke. */
export function ScribbleCircle(props: LoaderProps) {
  const st = { cyc: -1, L: [0, 0] };
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const paths = svg.querySelectorAll<SVGPathElement>('[data-pen]');
        const cyc = Math.floor(t / PERIOD);
        if (cyc !== st.cyc) {
          st.cyc = cyc;
          paths.forEach((p, i) => {
            p.setAttribute('d', scribble(cyc, i));
            st.L[i] = p.getTotalLength();
          });
        }
        const p = fract(t / PERIOD);
        paths.forEach((path, i) => {
          const L = st.L[i];
          const lag = i * 0.08;
          const head = easeInOutCubic(clamp((p - lag) / 0.45));
          const tail = easeInOutCubic(clamp((p - 0.55 - lag * 0.5) / 0.4));
          const len = Math.max(0.001, (head - tail) * L);
          path.setAttribute('stroke-dasharray', `${len} ${L * 2}`);
          path.setAttribute('stroke-dashoffset', `${-tail * L}`);
          path.setAttribute('opacity', head - tail < 0.002 ? '0' : '1');
        });
        const tip = svg.querySelector<SVGCircleElement>('[data-tip]')!;
        const h0 = easeInOutCubic(clamp(p / 0.45));
        const pt = paths[0].getPointAtLength(h0 * st.L[0]);
        tip.setAttribute('cx', `${pt.x}`);
        tip.setAttribute('cy', `${pt.y}`);
        tip.setAttribute('opacity', `${Math.sin(Math.PI * clamp(p / 0.5)) * 0.9}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <path data-pen="" fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <path data-pen="" fill="none" stroke={accent} strokeOpacity={0.55} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle data-tip="" r="3.4" fill={accent} />
        </>
      )}
    </SvgLoader>
  );
}

export const scribbleCircleMeta: LoaderMeta = {
  id: 'scribble-circle',
  name: 'Scribble Circle',
  category: 'lines-paths',
  renderer: 'svg',
  dimension: '2d',
  description: 'A hand-drawn pen circle scribbles itself in and erases, new every loop.',
  tags: ['hand-drawn', 'pen', 'scribble', 'stroke', 'sketch'],
  component: ScribbleCircle,
};
