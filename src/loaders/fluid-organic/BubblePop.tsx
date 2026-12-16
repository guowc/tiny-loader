import { SvgLoader, useUid, mix, fract, clamp, easeOutCubic, easeInOutSine, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { GlowFilter, GooGlowFilter, attrs, closedSmoothPath, qa } from './_utils';

const L = 2.4;
const N = 12; // outline points
const D = 8; // droplets
const RMAX = 30;
const pts = new Float32Array(N * 2);

/** A soap bubble swells and wobbles under the strain, then pops into a ring of droplets as the next one grows. */
export function BubblePop(props: LoaderProps) {
  const fid = useUid('bub-f');
  const gid = useUid('bub-g');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const u = fract(t / L);
        const g = easeInOutSine(u);
        const r = 3 + (RMAX - 3) * g;
        const strain = clamp((u - 0.55) / 0.45);
        const wob = 0.025 + 0.06 * strain * strain;
        for (let i = 0; i < N; i++) {
          const a = (i / N) * TAU;
          const k = 1 + wob * (Math.sin(3 * a + t * 7) + 0.6 * Math.sin(2 * a - t * 5));
          pts[i * 2] = 50 + Math.cos(a) * r * k;
          pts[i * 2 + 1] = 50 + Math.sin(a) * r * k;
        }
        const d = closedSmoothPath(pts);
        attrs(svg.querySelector('[data-b]'), { d, 'stroke-width': 1.6 + 1.6 * g });
        attrs(svg.querySelector('[data-hl]'), { cx: 50 - r * 0.38, cy: 50 - r * 0.42, rx: r * 0.2, ry: r * 0.12, opacity: 0.25 + 0.5 * g });
        // the popped skin: a ring flash + droplets thrown outward (from the previous bubble)
        const p = clamp(u / 0.38);
        const pe = easeOutCubic(p);
        attrs(svg.querySelector('[data-ring]'), { r: RMAX + 9 * pe, 'stroke-width': 3.2 * (1 - p), opacity: 1 - p });
        qa(svg, '[data-d]').forEach((c, i) => {
          const a = (i / D) * TAU + 0.2;
          const dist = RMAX + 2 + 14 * pe;
          attrs(c, { cx: 50 + Math.cos(a) * dist, cy: 50 + Math.sin(a) * dist + 6 * p * p, r: 4.6 * (1 - p * p) });
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            {/* soap film: clear centre, iridescent colour gathering at the rim */}
            <radialGradient id={gid} cx="0.42" cy="0.38" r="0.7">
              <stop offset="0" stopColor={accent} stopOpacity="0.04" />
              <stop offset="0.7" stopColor={accent} stopOpacity="0.22" />
              <stop offset="1" stopColor={mix(accent, '#ffffff', 0.3)} stopOpacity="0.6" />
            </radialGradient>
            <linearGradient id={`${gid}r`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.95" />
              <stop offset="0.45" stopColor={mix(accent, '#ffffff', 0.35)} />
              <stop offset="1" stopColor={accent} stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id={`${gid}d`} x1="20" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={mix(accent, '#ffffff', 0.45)} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
            <GlowFilter id={fid} glow={3.5} glowColor={accent} glowOpacity={0.5} spec={0.6} bump={1.2} shade={0.1} core={0} />
            <GooGlowFilter id={`${fid}d`} blur={0.6} sharp={10} shift={-4} glow={2.5} glowColor={accent} glowOpacity={0.5} bump={1.2} core={0} />
          </defs>
          <g filter={`url(#${fid})`}>
            <circle data-ring="" cx="50" cy="50" r={RMAX} fill="none" stroke={`url(#${gid}r)`} />
            <path data-b="" fill={`url(#${gid})`} stroke={`url(#${gid}r)`} strokeLinejoin="round" />
            <ellipse data-hl="" cx="40" cy="40" rx="5" ry="3" fill="#fff" transform="rotate(-35 40 40)" />
          </g>
          <g filter={`url(#${fid}d)`} fill={`url(#${gid}d)`}>
            {Array.from({ length: D }, (_, i) => (
              <circle key={i} data-d="" cx="50" cy="50" r="0" />
            ))}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const bubblePopMeta: LoaderMeta = {
  id: 'fluid-bubble-pop',
  name: 'Bubble Pop',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A bubble swells and wobbles under the strain, then pops into a ring of droplets as the next one grows.',
  tags: ['bubble', 'pop', 'soap', 'burst', 'droplets'],
  component: BubblePop,
};
