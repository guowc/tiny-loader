import { GlowFilter } from './_utils';
import { SvgLoader, useUid, mix, easeOutCubic, easeInOutSine, fract, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const PERIOD = 2;
const TENT = [-0.7, -0.24, 0.24, 0.7];

/** Contraction 0→1 fast, release 1→0 slow: a jellyfish swim stroke. */
const pulse = (p: number) => (p < 0.28 ? easeOutCubic(p / 0.28) : 1 - easeInOutSine((p - 0.28) / 0.72));

/** A jellyfish pulses its bell and drifts, tentacles trailing in a delayed wave. */
export function Jellyfish(props: LoaderProps) {
  const id = useUid('jelly');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / PERIOD);
        const c = pulse(p);
        const jy = 43 - 4 * Math.sin(p * TAU - 0.9); // bob: rises on the stroke
        const bw = 27 * (1 - 0.2 * c), bh = 23 * (1 + 0.14 * c);
        const L = 50 - bw, R = 50 + bw, top = jy - bh;
        let d = `M${L} ${jy}C${L} ${jy - bh * 0.95} ${50 - bw * 0.5} ${top} 50 ${top}C${50 + bw * 0.5} ${top} ${R} ${jy - bh * 0.95} ${R} ${jy}`;
        // scalloped margin
        const sc = 5;
        for (let i = sc - 1; i >= 0; i--) {
          const x0 = L + ((i + 1) / sc) * (R - L), x1 = L + (i / sc) * (R - L);
          d += `Q${((x0 + x1) / 2).toFixed(2)} ${(jy + 3.2 - 1.6 * c).toFixed(2)} ${x1.toFixed(2)} ${jy.toFixed(2)}`;
        }
        svg.querySelector('[data-bell]')!.setAttribute('d', d + 'Z');
        svg.querySelector('[data-inner]')!.setAttribute('d', `M${50 - bw * 0.62} ${jy}C${50 - bw * 0.6} ${jy - bh * 0.62} ${50 + bw * 0.6} ${jy - bh * 0.62} ${50 + bw * 0.62} ${jy}`);
        const glow = svg.querySelector('[data-glow]')!;
        glow.setAttribute('cy', `${jy - bh * 0.45}`);
        glow.setAttribute('rx', `${bw * 1.5}`);
        glow.setAttribute('opacity', `${0.55 + 0.45 * c}`);
        svg.querySelectorAll<SVGPathElement>('[data-t]').forEach((el, i) => {
          const oral = i >= TENT.length;
          const base = oral ? 50 + (i === TENT.length ? -3.5 : 3.5) : 50 + TENT[i] * bw;
          const len = oral ? 24 : 40 - Math.abs(TENT[i]) * 8;
          const segs = 8;
          let pd = '';
          let px = 0, py = 0;
          for (let s = 0; s <= segs; s++) {
            const u = s / segs;
            const lag = fract(p - u * 0.35);
            const sway = (oral ? 3 : 5.5) * u * Math.sin(lag * TAU + i * 0.9);
            const spread = (oral ? 0 : TENT[i] * 9 * u) * (0.6 + 0.8 * pulse(lag));
            const x = base + sway + spread;
            const y = jy + 1 + u * len * (1 - 0.16 * pulse(lag));
            if (!s) pd = `M${x.toFixed(2)} ${y.toFixed(2)}`;
            else pd += `Q${px.toFixed(2)} ${py.toFixed(2)} ${((px + x) / 2).toFixed(2)} ${((py + y) / 2).toFixed(2)}`;
            px = x;
            py = y;
          }
          el.setAttribute('d', pd + `L${px.toFixed(2)} ${py.toFixed(2)}`);
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={`${id}-b`} cx="0.42" cy="0.3" r="0.85">
              <stop offset="0" stopColor={color} stopOpacity="0.95" />
              <stop offset="0.2" stopColor={mix(accent, '#ffffff', 0.5)} stopOpacity="0.92" />
              <stop offset="0.55" stopColor={accent} stopOpacity="0.88" />
              <stop offset="1" stopColor={mix(accent, '#0a0614', 0.35)} stopOpacity="0.92" />
            </radialGradient>
            <GlowFilter id={`${id}-f`} glow={4} glowColor={accent} glowOpacity={0.45} bump={3} core={0.4} rim={0.55} />
            <radialGradient id={`${id}-g`}>
              <stop offset="0" stopColor={accent} stopOpacity="0.35" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${id}-t`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={mix(accent, '#ffffff', 0.35)} stopOpacity="0.95" />
              <stop offset="0.5" stopColor={accent} stopOpacity="0.7" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          <ellipse data-glow="" cx="50" cy="30" rx="30" ry="22" fill={`url(#${id}-g)`} />
          <g fill="none" strokeLinecap="round" stroke={`url(#${id}-t)`}>
            {TENT.map((_, i) => (
              <path key={i} data-t="" strokeWidth="3.6" />
            ))}
            <path data-t="" strokeWidth="5" stroke={mix(accent, '#ffffff', 0.2)} strokeOpacity={0.8} />
            <path data-t="" strokeWidth="5" stroke={mix(accent, '#ffffff', 0.2)} strokeOpacity={0.8} />
          </g>
          <g filter={`url(#${id}-f)`}>
            <path data-bell="" fill={`url(#${id}-b)`} />
          </g>
          <path data-inner="" fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const jellyfishMeta: LoaderMeta = {
  id: 'jellyfish-pulse',
  name: 'Jellyfish',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A jellyfish pulses its bell and drifts, tentacles trailing in a delayed wave.',
  tags: ['jellyfish', 'pulse', 'organic', 'ocean', 'tentacles'],
  component: Jellyfish,
};
