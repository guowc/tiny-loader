import { useRef } from 'react';
import { SvgLoader, useUid, noise2, clamp, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 5;
const BW = 9, GAP = 6.5;
const X0 = 50 - (N * BW + (N - 1) * GAP) / 2;
const WEIGHT = [0.62, 0.86, 1, 0.86, 0.62];

/** Voice-assistant bars that spring toward syllable-like targets with soft overshoot. */
export function VoiceEqualizer(props: LoaderProps) {
  const id = useUid('veq');
  const st = useRef({ h: new Float32Array(N).fill(0.3), v: new Float32Array(N) });
  return (
    <SvgLoader
      {...props}
      onFrame={(t, dt, svg) => {
        const s = st.current;
        // syllable envelope: bursts of "speech" with brief pauses
        const env = 0.35 + 0.65 * clamp(0.5 + 0.9 * noise2(t * 1.6, 3.3));
        const bars = svg.querySelectorAll<SVGRectElement>('[data-b]');
        const step = Math.min(dt, 1 / 30);
        for (let i = 0; i < N; i++) {
          const target = 0.16 + 0.84 * WEIGHT[i] * env * clamp(0.55 + 0.8 * noise2(t * 3.4 + i * 1.7, i * 9.1));
          // critically-underdamped spring for a lively, silky follow
          const a = (target - s.h[i]) * 170 - s.v[i] * 15;
          s.v[i] += a * step;
          s.h[i] += s.v[i] * step;
          const hh = clamp(s.h[i], 0.15, 1.08) * 64;
          const b = bars[i];
          b.setAttribute('y', `${50 - hh / 2}`);
          b.setAttribute('height', `${hh}`);
        }
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="18" x2="0" y2="82" gradientUnits="userSpaceOnUse">
              <stop offset="0.1" stopColor={accent} />
              <stop offset="0.5" stopColor={color} />
              <stop offset="0.9" stopColor={accent} />
            </linearGradient>
          </defs>
          {Array.from({ length: N }, (_, i) => (
            <rect key={i} data-b="" x={X0 + i * (BW + GAP)} y="40" width={BW} height="20" rx={BW / 2} fill={`url(#${id})`} />
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const voiceEqualizerMeta: LoaderMeta = {
  id: 'voice-equalizer',
  name: 'Voice Equalizer',
  category: 'waves-voice',
  renderer: 'svg',
  dimension: '2d',
  description: 'Voice-assistant bars spring toward syllable-like levels with soft overshoot.',
  tags: ['voice', 'equalizer', 'bars', 'assistant', 'audio'],
  component: VoiceEqualizer,
};
