import { SvgLoader, TAU, pingPong, type LoaderMeta, type LoaderProps } from '../../lib';

/** Two concentric pairs of arcs counter-rotating, their lengths breathing out of phase. */
export function DualArcs(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const o = svg.querySelector('[data-o]')!;
        const i = svg.querySelector('[data-i]')!;
        const p = t / 2.4;
        const lo = 6 + 30 * pingPong(p);
        const li = 6 + 30 * pingPong(p + 0.5);
        const ao = (t / 1.8) * 360 + 50 * Math.sin(TAU * p);
        const ai = -(t / 2.4) * 360 - 50 * Math.sin(TAU * p);
        o.setAttribute('stroke-dasharray', `${lo} ${50 - lo}`);
        i.setAttribute('stroke-dasharray', `${li} ${50 - li}`);
        o.setAttribute('transform', `rotate(${ao - lo * 1.8} 50 50)`);
        i.setAttribute('transform', `rotate(${ai - li * 1.8 + 90} 50 50)`);
      }}
    >
      {({ color, accent }) => (
        <>
          <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeOpacity={0.08} strokeWidth="5" />
          <circle cx="50" cy="50" r="27" fill="none" stroke={accent} strokeOpacity={0.1} strokeWidth="5" />
          <circle data-o="" cx="50" cy="50" r="40" pathLength={100} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
          <circle data-i="" cx="50" cy="50" r="27" pathLength={100} fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const dualArcsMeta: LoaderMeta = {
  id: 'dual-arcs',
  name: 'Dual Arcs',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'Two rings of arcs counter-rotating while their lengths breathe out of phase.',
  tags: ['spinner', 'arc', 'counter-rotate', 'concentric'],
  component: DualArcs,
};
