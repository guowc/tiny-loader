import { SvgLoader, useUid, mix, fract, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooGlowFilter, ShadowBlur, attrs } from './_utils';

const L = 2.2;
const R = 12;
const TRACK = 64;
const WL = 13, WR = 87; // inner faces of the walls
const TRAVEL = 0.8;

/** Position/shape of a bead at cycle phase u: rolls wall to wall, splats against each and rebounds. */
function bead(u: number) {
  const half = fract(u * 2);
  const dir = Math.floor(fract(u) * 2) === 0 ? 1 : -1; // +1 heading right
  const from = dir > 0 ? WL + R : WR - R, to = dir > 0 ? WR - R : WL + R;
  if (half < TRAVEL) {
    const h = half / TRAVEL;
    const q = 0.5 * (h + easeInOutSine(h)); // leaves and arrives with momentum
    const v = 0.5 + 0.5 * Math.sin(Math.PI * h); // relative speed
    const rx = R * (1 + 0.22 * v), ry = R * (1 - 0.14 * v);
    return { x: from + (to - from) * q, rx, ry };
  }
  // splat: the leading edge stays on the wall while the bead flattens, then springs off
  const k = (half - TRAVEL) / (1 - TRAVEL);
  const c = Math.sin(Math.PI * k);
  const rx = R * (1 + 0.11 * (1 - c) - 0.32 * c), ry = R * (1 - 0.07 * (1 - c) + 0.3 * c);
  const wall = dir > 0 ? WR : WL;
  return { x: wall - dir * rx, rx, ry };
}

/** A bead of mercury races along a groove, splats against each wall and rebounds, a taffy droplet trailing behind. */
export function MercuryRun(props: LoaderProps) {
  const fid = useUid('merc-f');
  const gid = useUid('merc-g');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const u = t / L;
        const b = bead(u);
        attrs(svg.querySelector('[data-b]'), { cx: b.x, cy: TRACK - b.ry, rx: b.rx, ry: b.ry });
        const tr = bead(u - 0.03);
        attrs(svg.querySelector('[data-tr]'), { cx: tr.x, cy: TRACK - 4.8 });
        attrs(svg.querySelector('[data-shd]'), { cx: b.x, rx: b.rx * 0.9 });
        attrs(svg.querySelector('[data-sp]'), { cx: b.x - b.rx * 0.32, cy: TRACK - b.ry * 1.45, rx: b.rx * 0.32, ry: b.ry * 0.2 });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={gid} x1="0" y1={TRACK - 2 * R - 1} x2="0" y2={TRACK + 1} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.38" stopColor={color} />
              <stop offset="0.62" stopColor={mix(accent, '#0a0614', 0.55)} />
              <stop offset="0.85" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
            <linearGradient id={`${gid}w`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={color} stopOpacity="0.95" />
              <stop offset="1" stopColor={color} stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id={`${gid}t`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0.35" />
              <stop offset="1" stopColor={color} stopOpacity="0.16" />
            </linearGradient>
            <GooGlowFilter id={fid} blur={2.2} sharp={22} shift={-9} glow={4} glowColor={accent} glowOpacity={0.5} bump={2} spec={1.3} rim={0.6} core={0.15} />
            <ShadowBlur id={`${fid}s`} blur={1.4} />
          </defs>
          <rect x={WL - 4} y={TRACK - 1} width={WR - WL + 8} height="7" rx="3.5" fill={`url(#${gid}t)`} />
          <ellipse data-shd="" cx="50" cy={TRACK + 1} rx={R} ry="1.6" fill="#000" opacity="0.4" filter={`url(#${fid}s)`} />
          <rect x={WL - 6} y="34" width="6" height={TRACK - 30} rx="3" fill={`url(#${gid}w)`} />
          <rect x={WR} y="34" width="6" height={TRACK - 30} rx="3" fill={`url(#${gid}w)`} />
          <g filter={`url(#${fid})`} fill={`url(#${gid})`}>
            <circle data-tr="" cx="50" cy={TRACK - 4.8} r="4.8" />
            <ellipse data-b="" cx="50" cy={TRACK - R} rx={R} ry={R} />
          </g>
          <ellipse data-sp="" cx="47" cy="50" rx="3" ry="1.8" fill="#fff" fillOpacity="0.7" />
        </>
      )}
    </SvgLoader>
  );
}

export const mercuryRunMeta: LoaderMeta = {
  id: 'fluid-mercury-run',
  name: 'Mercury Run',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A bead of mercury races along a groove, splats against each wall and rebounds with a trailing droplet.',
  tags: ['mercury', 'bead', 'liquid metal', 'bounce', 'goo'],
  component: MercuryRun,
};
