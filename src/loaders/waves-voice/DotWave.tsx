import { SvgLoader, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 9;
const P = 1.8;

/** A row of dots rides a sine swell; crests grow, brighten and warm toward the accent. */
export function DotWave(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        svg.querySelectorAll<SVGGElement>('[data-d]').forEach((g, i) => {
          const ph = (t / P) * TAU - i * 0.62;
          const s = Math.sin(ph); // -1 trough .. 1 crest
          const crest = Math.pow(0.5 + 0.5 * s, 2);
          g.setAttribute('transform', `translate(${10 + i * 10} ${50 - s * 16}) scale(${0.65 + 0.55 * crest})`);
          (g.children[0] as SVGElement).setAttribute('opacity', `${0.35 + 0.65 * (0.5 + 0.5 * s)}`);
          (g.children[1] as SVGElement).setAttribute('opacity', `${crest}`);
          // shadow on baseline
          const sh = svg.querySelectorAll<SVGEllipseElement>('[data-s]')[i];
          sh.setAttribute('rx', `${2.6 - 1.2 * (0.5 + 0.5 * s)}`);
          sh.setAttribute('opacity', `${0.18 - 0.12 * (0.5 + 0.5 * s)}`);
        });
      }}
    >
      {({ color, accent }) => (
        <>
          {Array.from({ length: N }, (_, i) => (
            <ellipse key={`s${i}`} data-s="" cx={10 + i * 10} cy="74" rx="2" ry="0.9" fill={color} />
          ))}
          {Array.from({ length: N }, (_, i) => (
            <g key={i} data-d="">
              <circle r="3.6" fill={color} />
              <circle r="3.6" fill={accent} opacity="0" />
            </g>
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const dotWaveMeta: LoaderMeta = {
  id: 'dot-wave-row',
  name: 'Dot Wave',
  category: 'waves-voice',
  renderer: 'svg',
  dimension: '2d',
  description: 'A row of dots rides a sine swell, crests growing and warming to the accent.',
  tags: ['dots', 'wave', 'sine', 'row', 'minimal'],
  component: DotWave,
};
