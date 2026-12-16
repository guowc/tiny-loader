import { SvgLoader, useUid, clamp, fract, easeInOutCubic, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { SphereDefs, UnitSphere } from './_svg';

const P = 3;
const GAP = 15.5;
const RING = 15;
const RING_A = [Math.PI, -Math.PI / 2, 0, Math.PI / 2]; // left, top, right, bottom

/** Four glossy assistant beads bob in a row, gather into a spinning ring, then glide back out. */
export function AssistantDots(props: LoaderProps) {
  const glow = useUid('adg');
  const sa = useUid('ada');
  const sc = useUid('adc');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / P);
        const m = p < 0.6 ? easeInOutCubic(clamp((p - 0.12) / 0.26)) : 1 - easeInOutCubic(clamp((p - 0.7) / 0.26));
        const spin = easeInOutCubic(clamp((p - 0.18) / 0.72)) * TAU;
        svg.querySelectorAll<SVGGElement>('[data-d]').forEach((c, i) => {
          const rx = 50 + (i - 1.5) * GAP;
          const hop = Math.max(0, Math.sin(t * 7 - i * 0.9));
          const bob = -5 * hop * (1 - m);
          const a = RING_A[i] + spin;
          const x = rx + (50 + Math.cos(a) * RING - rx) * m;
          const y = 50 + bob + Math.sin(a) * RING * m;
          const r = 6 + 0.7 * Math.sin(Math.PI * m);
          c.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${r.toFixed(3)})`);
        });
        const g = svg.querySelector('[data-g]')!;
        g.setAttribute('r', `${20 + 12 * m}`);
        g.setAttribute('opacity', `${0.35 + 0.5 * m}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={glow}>
              <stop offset="0" stopColor={accent} stopOpacity="0.55" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <SphereDefs id={sa} base={accent} />
            <SphereDefs id={sc} base={color} />
          </defs>
          <circle data-g="" cx="50" cy="50" fill={`url(#${glow})`} />
          {RING_A.map((_, i) => (
            <g key={i} data-d="">
              <UnitSphere id={i % 2 ? sc : sa} />
            </g>
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const assistantDotsMeta: LoaderMeta = {
  id: 'assistant-dots',
  name: 'Assistant Dots',
  category: 'waves-voice',
  renderer: 'svg',
  dimension: '2d',
  description: 'Four glossy beads bob in a row, gather into a spinning ring, then glide back out.',
  tags: ['dots', 'assistant', 'voice', 'thinking', 'glossy'],
  component: AssistantDots,
};
