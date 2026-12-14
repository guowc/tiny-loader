import { SvgLoader, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { bump, qa, SANS } from './_utils';

const WORD = 'LOADING';
const SP = 10.6;
const X0 = 50 - ((WORD.length - 1) * SP) / 2;

/** Tracked capitals ride a soft wave, each lifting and catching the accent as the crest passes. */
export function WaveLetters(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const crest = fract(t / 1.6) * (WORD.length + 2) - 1;
        const base = qa<SVGTextElement>(svg, '[data-c]');
        const hot = qa<SVGTextElement>(svg, '[data-h]');
        for (let i = 0; i < WORD.length; i++) {
          const b = bump(i - crest, 2.2);
          const y = (55 - b * 5).toFixed(2);
          base[i].setAttribute('y', y);
          hot[i].setAttribute('y', y);
          base[i].setAttribute('fill-opacity', (0.35 + 0.45 * b).toFixed(3));
          hot[i].setAttribute('fill-opacity', (b * b).toFixed(3));
        }
      }}
    >
      {({ color, accent }) =>
        [color, accent].map((c, k) => (
          <g key={k} fontFamily={SANS} fontSize="12.5" fontWeight={600} textAnchor="middle">
            {WORD.split('').map((ch, i) => (
              <text key={i} {...{ [k ? 'data-h' : 'data-c']: '' }} x={X0 + i * SP} y={55} fill={c} fillOpacity={k ? 0 : 0.35}>
                {ch}
              </text>
            ))}
          </g>
        ))
      }
    </SvgLoader>
  );
}

export const waveLettersMeta: LoaderMeta = {
  id: 'wave-letters',
  name: 'Wave Letters',
  category: 'text-typing',
  renderer: 'svg',
  dimension: '2d',
  description: 'Tracked capitals ride a soft wave, lifting and catching the accent as it passes.',
  tags: ['text', 'wave', 'letters', 'loading'],
  component: WaveLetters,
};
