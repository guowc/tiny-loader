import { SvgLoader, useUid, easeOutCubic, smoothstep, fract, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 4;
const P = 2.6;

/** Soft rings ripple outward from a pulsing mic dot, each emission giving the core a gentle kick. */
export function VoiceRipples(props: LoaderProps) {
  const g = useUid('vrp');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        svg.querySelectorAll<SVGCircleElement>('[data-r]').forEach((c, i) => {
          const p = fract(t / P + i / N);
          const e = easeOutCubic(p);
          c.setAttribute('r', `${9 + 36 * e}`);
          c.setAttribute('stroke-opacity', `${Math.pow(1 - p, 1.6) * smoothstep(0, 0.06, p) * 0.9}`);
          c.setAttribute('stroke-width', `${0.6 + 3 * (1 - e)}`);
        });
        // kick each time a ring is emitted (every P/N)
        const q = fract((t / P) * N);
        const kick = smoothstep(0, 0.1, q) * Math.exp(-q * 4.5);
        svg.querySelector('[data-core]')!.setAttribute('r', `${7.5 + 2.2 * kick}`);
        svg.querySelector('[data-halo]')!.setAttribute('r', `${16 + 6 * kick}`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={g}>
              <stop offset="0" stopColor={accent} stopOpacity="0.55" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          {Array.from({ length: N }, (_, i) => (
            <circle key={i} data-r="" cx="50" cy="50" r="10" fill="none" stroke={i % 2 ? accent : color} />
          ))}
          <circle data-halo="" cx="50" cy="50" r="16" fill={`url(#${g})`} />
          <circle data-core="" cx="50" cy="50" r="7.5" fill={color} />
        </>
      )}
    </SvgLoader>
  );
}

export const voiceRipplesMeta: LoaderMeta = {
  id: 'voice-ripples',
  name: 'Voice Ripples',
  category: 'waves-voice',
  renderer: 'svg',
  dimension: '2d',
  description: 'Soft rings ripple out from a mic dot that kicks with every emission.',
  tags: ['ripple', 'rings', 'voice', 'pulse', 'mic'],
  component: VoiceRipples,
};
