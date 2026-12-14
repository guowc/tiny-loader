import { SvgLoader, useUid, fract, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 120;
const P = 2.2;

/** A single quiet line carries a travelling wave packet from edge to edge, with a fainter echo behind. */
export function WavePacket(props: LoaderProps) {
  const fade = useUid('wpf');
  const mask = useUid('wpm');
  const blur = useUid('wpb');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const u = fract(t / P);
        const build = (c: number, amp: number, k: number, ph: number) => {
          let d = '';
          for (let i = 0; i <= N; i++) {
            const x = i / N;
            const z = (x - c) / 0.13;
            const edge = Math.sin(Math.PI * x);
            const y = 50 - amp * Math.exp(-z * z) * edge * Math.sin((x - c) * k - ph);
            d += `${i ? 'L' : 'M'}${(6 + x * 88).toFixed(2)} ${y.toFixed(2)}`;
          }
          return d;
        };
        const c1 = -0.25 + 1.5 * u;
        const c2 = -0.25 + 1.5 * fract(u + 0.5);
        const main = build(c1, 22, 38, t * 9);
        svg.querySelectorAll('[data-m]').forEach((n) => n.setAttribute('d', main));
        svg.querySelector('[data-e]')!.setAttribute('d', build(c2, 11, 30, t * 7));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={fade} x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.18" stopColor="#fff" stopOpacity="1" />
              <stop offset="0.82" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <rect x="0" y="0" width="100" height="100" fill={`url(#${fade})`} />
            </mask>
            <filter id={blur} filterUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <feGaussianBlur stdDeviation="2" />
            </filter>
          </defs>
          <g mask={`url(#${mask})`}>
            <path data-e="" fill="none" stroke={accent} strokeOpacity="0.4" strokeWidth="1.4" strokeLinejoin="round" />
            <path data-m="" fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="5" filter={`url(#${blur})`} />
            <path data-m="" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const wavePacketMeta: LoaderMeta = {
  id: 'wave-packet',
  name: 'Wave Packet',
  category: 'waves-voice',
  renderer: 'svg',
  dimension: '2d',
  description: 'A quiet line carries a travelling wave packet edge to edge, trailed by an echo.',
  tags: ['wave', 'packet', 'line', 'signal'],
  component: WavePacket,
};
