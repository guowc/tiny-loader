import { SvgLoader, useUid, easeInOutCubic, pingPong, lerp, fract, type LoaderMeta, type LoaderProps } from '../../lib';

const PERIOD = 2.8;

/** 5-point star path with softly rounded corners. rho = inner/outer radius. */
function star(R: number, rho: number, rotDeg: number, round = 0.18) {
  const v: [number, number][] = [];
  for (let k = 0; k < 10; k++) {
    const a = ((rotDeg - 90 + k * 36) * Math.PI) / 180;
    const r = k % 2 ? R * rho : R;
    v.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
  }
  let d = '';
  for (let k = 0; k < 10; k++) {
    const p = v[(k + 9) % 10], c = v[k], n = v[(k + 1) % 10];
    const ax = c[0] + (p[0] - c[0]) * round, ay = c[1] + (p[1] - c[1]) * round;
    const bx = c[0] + (n[0] - c[0]) * round, by = c[1] + (n[1] - c[1]) * round;
    d += `${k ? 'L' : 'M'}${ax.toFixed(2)} ${ay.toFixed(2)}Q${c[0].toFixed(2)} ${c[1].toFixed(2)} ${bx.toFixed(2)} ${by.toFixed(2)}`;
  }
  return d + 'Z';
}

/** A pentagon pinches into a star and relaxes back, while a counter-phased inner star turns the other way. */
export function StarMorph(props: LoaderProps) {
  const id = useUid('star');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const ph = t / PERIOD;
        const m = pingPong(ph);
        const rot = (Math.floor(ph) + easeInOutCubic(fract(ph))) * 72;
        svg.querySelector('[data-outer]')!.setAttribute('d', star(40, lerp(0.81, 0.42, m), rot));
        const ph2 = ph + 0.5;
        const m2 = pingPong(ph2);
        const rot2 = -(Math.floor(ph2) + easeInOutCubic(fract(ph2))) * 72 + 36;
        svg.querySelector('[data-inner]')!.setAttribute('d', star(18 + 3 * m2, lerp(0.81, 0.38, m2), rot2, 0.22));
        svg.querySelector('[data-halo]')!.setAttribute('r', (6 + 10 * (1 - m)).toFixed(2));
        svg.querySelector('[data-halo]')!.setAttribute('opacity', (0.3 + 0.5 * (1 - m)).toFixed(3));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={id}>
              <stop offset="0" stopColor={accent} stopOpacity={0.9} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <path data-outer="" fill={color} fillOpacity={0.06} stroke={color} strokeWidth="3.6" strokeLinejoin="round" />
          <circle data-halo="" cx="50" cy="50" r="8" fill={`url(#${id})`} />
          <path data-inner="" fill={accent} fillOpacity={0.85} stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const starMorphMeta: LoaderMeta = {
  id: 'geo-star-morph',
  name: 'Star Morph',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'A pentagon pinches into a star and relaxes, with a counter-phased inner star turning the other way.',
  tags: ['star', 'pentagon', 'morph', 'counter-rotate'],
  component: StarMorph,
};
