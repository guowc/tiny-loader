import { SvgLoader, useUid, easeInOutCubic, clamp, fract, type LoaderMeta, type LoaderProps } from '../../lib';

const KNOT = (() => {
  const n = 240;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * Math.PI * 2;
    const x = Math.sin(s) + 2 * Math.sin(2 * s);
    const y = Math.cos(s) - 2 * Math.cos(2 * s);
    d += `${i ? 'L' : 'M'}${(50 + x * 13.2).toFixed(2)} ${(50 + y * 13.2 - 1.5).toFixed(2)}`;
  }
  return d + 'Z';
})();
const PERIOD = 3.2;

/** A trefoil knot draws itself like a signature, then undraws from its tail. */
export function TrefoilDraw(props: LoaderProps) {
  const id = useUid('trefoil');
  let L = 0;
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const path = svg.querySelector<SVGPathElement>('[data-line]')!;
        const glow = svg.querySelector<SVGPathElement>('[data-glow]')!;
        if (!L) L = path.getTotalLength();
        const p = fract(t / PERIOD);
        const cyc = Math.floor(t / PERIOD);
        const head = easeInOutCubic(clamp(p / 0.62));
        const tail = easeInOutCubic(clamp((p - 0.38) / 0.62));
        const start = ((cyc * 0.37) % 1) * L; // each pass starts at a new spot
        const len = Math.max(0.001, (head - tail) * L);
        path.setAttribute('stroke-dasharray', `${len} ${Math.max(0.001, L - len)}`);
        path.setAttribute('stroke-dashoffset', `${-((start + tail * L) % L)}`);
        glow.setAttribute('stroke-dasharray', `${len} ${Math.max(0.001, L - len)}`);
        glow.setAttribute('stroke-dashoffset', `${-((start + tail * L) % L)}`);
        const pt = path.getPointAtLength((start + head * L) % L);
        const dot = svg.querySelector<SVGCircleElement>('[data-dot]')!;
        dot.setAttribute('cx', `${pt.x}`);
        dot.setAttribute('cy', `${pt.y}`);
        const vis = Math.sin(Math.PI * clamp(p / 0.95)) ** 0.5;
        dot.setAttribute('opacity', `${vis}`);
        const core = svg.querySelector<SVGCircleElement>('[data-core]')!;
        core.setAttribute('cx', `${pt.x}`);
        core.setAttribute('cy', `${pt.y}`);
        core.setAttribute('opacity', `${vis}`);
        svg.querySelector('[data-rot]')!.setAttribute('transform', `rotate(${(t * 12) % 360} 50 50)`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={accent} />
              <stop offset="0.55" stopColor={color} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
            <filter id={`${id}-b`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.2" />
            </filter>
            <radialGradient id={`${id}-g`}>
              <stop offset="0" stopColor={accent} stopOpacity="0.7" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <g data-rot="">
            <path d={KNOT} fill="none" stroke={color} strokeOpacity={0.09} strokeWidth="6.5" strokeLinejoin="round" />
            <path data-glow="" d={KNOT} fill="none" stroke={accent} strokeOpacity={0.55} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${id}-b)`} />
            <path data-line="" d={KNOT} fill="none" stroke={`url(#${id})`} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle data-dot="" r="11" fill={`url(#${id}-g)`} />
            <circle data-core="" r="2.6" fill="#ffffff" fillOpacity={0.9} />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const trefoilDrawMeta: LoaderMeta = {
  id: 'trefoil-draw',
  name: 'Trefoil Draw',
  category: 'lines-paths',
  renderer: 'svg',
  dimension: '2d',
  description: 'A trefoil knot draws itself like a signature, then undraws.',
  tags: ['knot', 'stroke', 'draw', 'logo', 'signature'],
  component: TrefoilDraw,
};
