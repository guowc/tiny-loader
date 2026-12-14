import { SvgLoader, useUid, noise2, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { closedSmoothPath } from './_utils';

const N = 18;
const pts = new Float32Array(N * 2);

function blob(t: number, seed: number, R: number, amp: number, period: number) {
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU;
    // noise sampled around the outline, drifting along a closed loop in time
    const ph = (t / period) * TAU;
    const nx = Math.cos(a) * 1.1 + Math.cos(ph) * 0.9 + seed * 5.1;
    const ny = Math.sin(a) * 1.1 + Math.sin(ph) * 0.9 + seed * 3.7;
    const n = noise2(nx, ny);
    const r = R + amp * n + 0.6 * Math.sin(a * 3 + ph);
    pts[i * 2] = 50 + Math.cos(a) * r;
    pts[i * 2 + 1] = 50 + Math.sin(a) * r;
  }
  return closedSmoothPath(pts);
}

/** An organic blob breathes and morphs, layered like a living cell. */
export function NoiseBlob(props: LoaderProps) {
  const id = useUid('nblob');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        svg.querySelector('[data-outer]')!.setAttribute('d', blob(t, 1, 33, 7, 6));
        svg.querySelector('[data-mid]')!.setAttribute('d', blob(t + 1.7, 2, 25, 6, 5));
        svg.querySelector('[data-core]')!.setAttribute('d', blob(t + 3.1, 3, 13, 4, 4));
        svg.querySelector('[data-rot]')!.setAttribute('transform', `rotate(${(t * 15) % 360} 50 50)`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={`${id}-a`} cx="0.4" cy="0.35" r="0.75">
              <stop offset="0" stopColor={accent} stopOpacity="0.45" />
              <stop offset="1" stopColor={accent} stopOpacity="0.08" />
            </radialGradient>
            <radialGradient id={`${id}-b`} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor={color} stopOpacity="1" />
              <stop offset="1" stopColor={accent} stopOpacity="0.9" />
            </radialGradient>
          </defs>
          <g data-rot="">
            <path data-outer="" fill={`url(#${id}-a)`} stroke={accent} strokeOpacity={0.5} strokeWidth="1.2" />
            <path data-mid="" fill={accent} fillOpacity={0.18} stroke={color} strokeOpacity={0.35} strokeWidth="0.8" />
            <path data-core="" fill={`url(#${id}-b)`} />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const noiseBlobMeta: LoaderMeta = {
  id: 'noise-blob',
  name: 'Noise Blob',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A layered organic blob breathes and morphs like a living cell.',
  tags: ['blob', 'noise', 'morph', 'organic', 'cell'],
  component: NoiseBlob,
};
