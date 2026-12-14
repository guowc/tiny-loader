import { SvgLoader, clamp, fract, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 8;
const R = 38;

const easeOutBack = (x: number) => {
  const c1 = 1.5, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

function wedge(i: number) {
  const gap = 0.05;
  const a0 = (i / N) * TAU - Math.PI / 2 + gap, a1 = ((i + 1) / N) * TAU - Math.PI / 2 - gap;
  const p = (a: number, r: number) => `${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`;
  return `M${p(a0, 7)} L${p(a0, R)} A${R} ${R} 0 0 1 ${p(a1, R)} L${p(a1, 7)} A7 7 0 0 0 ${p(a0, 7)}Z`;
}

/** Clock-like sweep: pie slices pop in behind a hand, then pop out on the next revolution. */
export function PieSweep(props: LoaderProps) {
  const slices = Array.from({ length: N }, (_, i) => i);
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / 3.2);
        const half = p < 0.5;
        const q = (p % 0.5) * 2; // 0..1 per revolution
        const ws = svg.querySelectorAll('[data-w]');
        const hs = svg.querySelectorAll('[data-wa]');
        for (let i = 0; i < N; i++) {
          const local = clamp((q * N - i) / 1.6);
          const s = half ? easeOutBack(local) : 1 - easeOutBack(local) * 0.999;
          const sc = clamp(s, 0, 1.2);
          const tr = `translate(50 50) scale(${sc.toFixed(3)}) translate(-50 -50)`;
          ws[i].setAttribute('transform', tr);
          hs[i].setAttribute('transform', tr);
          const fresh = half ? Math.max(0, 1 - Math.abs(q * N - i - 0.8) / 2.2) : 0;
          hs[i].setAttribute('fill-opacity', fresh.toFixed(3));
          ws[i].setAttribute('fill-opacity', (0.35 + 0.5 * (i / N)).toFixed(3));
        }
        const ha = q * 360;
        svg.querySelector('[data-hand]')!.setAttribute('transform', `rotate(${ha} 50 50)`);
      }}
    >
      {({ color, accent }) => (
        <>
          <circle cx="50" cy="50" r={R + 4} fill="none" stroke={color} strokeOpacity={0.12} strokeWidth="1.5" />
          {slices.map((i) => (
            <g key={i}>
              <path data-w="" d={wedge(i)} fill={color} fillOpacity={0.6} />
              <path data-wa="" d={wedge(i)} fill={accent} fillOpacity={0} />
            </g>
          ))}
          <g data-hand="">
            <line x1="50" y1="50" x2="50" y2={50 - R - 4} stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="50" cy={50 - R - 4} r="3" fill={accent} />
          </g>
          <circle cx="50" cy="50" r="4" fill={accent} />
        </>
      )}
    </SvgLoader>
  );
}

export const pieSweepMeta: LoaderMeta = {
  id: 'pie-sweep',
  name: 'Pie Sweep',
  category: 'rings-progress',
  renderer: 'svg',
  dimension: '2d',
  description: 'A clock hand sweeps as pie slices pop in behind it, then pop out on the next turn.',
  tags: ['clock', 'pie', 'wedge', 'progress'],
  component: PieSweep,
};
