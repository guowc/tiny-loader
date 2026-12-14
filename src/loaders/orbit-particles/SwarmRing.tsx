import { SvgLoader, smoothstep, fract, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 12;
const P = 3.6;
const R = 30;
// deterministic swarm parameters per dot
const SW = Array.from({ length: N }, (_, i) => {
  const h = (k: number) => { const s = Math.sin((i + 1) * 91.7 + k * 13.3) * 43758.5; return s - Math.floor(s); };
  return { r: 6 + h(1) * 20, fx: 1 + Math.floor(h(2) * 3), fy: 1 + Math.floor(h(3) * 3), px: h(4) * TAU, py: h(5) * TAU };
});

/** A ring of dots dissolves into a living swarm, then snaps back into formation. */
export function SwarmRing(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const u = fract(t / P);
        const spin = (t / P) * TAU * 0.5 - Math.PI / 2;
        const nodes = svg.querySelectorAll<SVGGElement>('[data-d]');
        nodes.forEach((n, i) => {
          const d = i * 0.012;
          const e = smoothstep(0.22 + d, 0.45 + d, u) * (1 - smoothstep(0.62 + d, 0.88 + d, u));
          const a = spin + (i / N) * TAU;
          const rx = 50 + Math.cos(a) * R, ry = 50 + Math.sin(a) * R;
          const q = SW[i], w = TAU * (t / P) * 2;
          const sx = 50 + Math.sin(w * q.fx + q.px) * q.r;
          const sy = 50 + Math.cos(w * q.fy + q.py) * q.r;
          n.setAttribute('transform', `translate(${rx + (sx - rx) * e} ${ry + (sy - ry) * e}) scale(${1 - 0.45 * e})`);
          (n.lastElementChild as SVGElement).setAttribute('opacity', `${e}`);
        });
        const ring = svg.querySelector('[data-ring]')!;
        const e0 = smoothstep(0.2, 0.42, u) * (1 - smoothstep(0.66, 0.9, u));
        ring.setAttribute('stroke-opacity', `${0.1 * (1 - e0)}`);
        ring.setAttribute('r', `${R + e0 * 6}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <circle data-ring="" cx="50" cy="50" r={R} fill="none" stroke={color} strokeWidth="1" />
          {Array.from({ length: N }, (_, i) => (
            <g key={i} data-d="">
              <circle r="4" fill={color} />
              <circle r="4" fill={accent} opacity="0" />
            </g>
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const swarmRingMeta: LoaderMeta = {
  id: 'swarm-ring',
  name: 'Swarm Ring',
  category: 'orbit-particles',
  renderer: 'svg',
  dimension: '2d',
  description: 'A ring of dots dissolves into a living swarm, then snaps back into formation.',
  tags: ['swarm', 'dots', 'ring', 'morph'],
  component: SwarmRing,
};
