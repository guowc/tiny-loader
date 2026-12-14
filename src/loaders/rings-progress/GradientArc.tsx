import { SvgLoader, useUid, easeInOutCubic, fract, type LoaderMeta, type LoaderProps } from '../../lib';

/** A gradient arc that stretches and contracts while rotating (Material-style, refined). */
export function GradientArc(props: LoaderProps) {
  const id = useUid('garc');
  const C = 2 * Math.PI * 38;
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const arc = svg.querySelector<SVGCircleElement>('[data-arc]')!;
        const p = fract(t / 1.6);
        const head = easeInOutCubic(Math.min(1, p * 2));
        const tail = easeInOutCubic(Math.max(0, p * 2 - 1));
        const len = Math.max(0.04, head - tail) * C * 0.8;
        const off = -(tail * 0.8 + Math.floor(t / 1.6) * 0.2) * C;
        arc.setAttribute('stroke-dasharray', `${len} ${C}`);
        arc.setAttribute('stroke-dashoffset', `${off}`);
        svg.querySelector('[data-rot]')!.setAttribute('transform', `rotate(${(t * 140) % 360} 50 50)`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="38" fill="none" stroke={color} strokeOpacity={0.1} strokeWidth="6" />
          <g data-rot="">
            <circle data-arc="" cx="50" cy="50" r="38" fill="none" stroke={`url(#${id})`} strokeWidth="6" strokeLinecap="round" />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const gradientArcMeta: LoaderMeta = {
  id: 'gradient-arc',
  name: 'Gradient Arc',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'A gradient arc that stretches, contracts and spins.',
  tags: ['spinner', 'arc', 'gradient', 'classic'],
  component: GradientArc,
};
