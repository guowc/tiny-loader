import { SvgLoader, useUid, fract, clamp, easeOutCubic, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, nodes, win } from './_utils';

const P = 2.9;
const OUT = 30;
const SNAP = 0.8; // phase where the dot lands in the slot

/** Polar path of the dot for one cycle (radius, angle) — leaves the slot, drifts along an arc, gets pulled back in. */
function pos(k: number, p: number) {
  const a0 = k * 2.27 - 0.6;
  const leave = easeOutCubic(win(p, 0.06, 0.34));
  const pull = win(p, 0.5, SNAP - 0.5);
  const r = OUT * leave * (1 - pull * pull * pull * pull);
  const a = a0 + 1.9 * easeInOutSine(win(p, 0.12, 0.6));
  return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r, a] as const;
}

/** A dot drifts out, is yanked back by an unseen magnet and snaps into its slot with a ripple. */
export function MagnetSnap(props: LoaderProps) {
  const blur = useUid('mag-blur');
  const halo = useUid('mag-halo');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const k = Math.floor(t / P), p = fract(t / P);
        const [x, y, a] = pos(k, p);
        const [x2, y2] = pos(k, Math.min(1, p + 0.012));
        const v = Math.hypot(x2 - x, y2 - y);
        // landing: spring overshoot through the slot along the approach direction
        const land = p >= SNAP ? (p - SNAP) / (1 - SNAP) : 0;
        const wob = p >= SNAP ? -3.2 * Math.exp(-land * 6) * Math.sin(land * Math.PI * 3) : 0;
        const dx = x + Math.cos(a) * wob, dy = y + Math.sin(a) * wob;
        const ang = v > 0.05 ? (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI : 0;
        const stretch = 1 + clamp(v * 0.35, 0, 0.9);
        const squash = p >= SNAP ? 1 + 0.35 * Math.exp(-land * 7) * Math.cos(land * Math.PI * 4) : 1;
        const tf = `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${ang.toFixed(1)}) scale(${(stretch / Math.sqrt(squash)).toFixed(3)} ${(squash / Math.sqrt(stretch)).toFixed(3)})`;
        for (const el of nodes(svg, 'dot')) el.setAttribute('transform', tf);
        // docked energy: peaks at the snap, fades as the dot leaves again
        const lit = p >= SNAP ? 1 : clamp(1 - win(p, 0.0, 0.3));
        const flash = p >= SNAP ? Math.exp(-land * 5) : Math.exp(-(p + 1 - SNAP) / (1 - SNAP) * 5);
        attrs(nodes(svg, 'slot')[0], {
          'stroke-opacity': 0.6 + 0.4 * lit,
          transform: `translate(50 50) scale(${(p >= SNAP ? 1 + 0.14 * Math.exp(-land * 6) * Math.sin(land * Math.PI * 3) : 1).toFixed(3)})`,
        });
        attrs(nodes(svg, 'fill')[0], { 'fill-opacity': 0.12 + 0.45 * lit * (0.5 + 0.5 * flash) });
        attrs(nodes(svg, 'h')[0], { opacity: 0.35 + 0.65 * flash });
        // ripple travels outward after the snap (and finishes into the next cycle)
        const rp = fract(p - SNAP) / 0.55;
        const rip = nodes(svg, 'rip')[0];
        if (rp < 1) {
          const e = easeOutCubic(rp);
          const s = 1 + 2.6 * e;
          attrs(rip, { transform: `translate(50 50) scale(${s.toFixed(3)})`, 'stroke-opacity': 0.9 * (1 - rp) * (1 - rp), 'stroke-width': 3 / s });
        } else attrs(rip, { 'stroke-opacity': 0 });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={blur} x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="2.6" />
            </filter>
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity="0.55" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle data-h="" cx="50" cy="50" r="30" fill={`url(#${halo})`} />
          <rect data-rip="" x="-13" y="-13" width="26" height="26" rx="8" fill="none" stroke={accent} />
          <g data-slot="" stroke={color} strokeWidth="2.6" fill="none">
            <rect data-fill="" x="-13" y="-13" width="26" height="26" rx="8" fill={accent} stroke="none" />
            <rect x="-13" y="-13" width="26" height="26" rx="8" />
          </g>
          <g data-dot="">
            <circle r="10.5" fill={accent} opacity="0.85" filter={`url(#${blur})`} />
          </g>
          <g data-dot="">
            <circle r="7.4" fill={color} />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const magnetSnapMeta: LoaderMeta = {
  id: 'sig-magnet-snap',
  name: 'Magnet Snap',
  category: 'signature',
  renderer: 'svg',
  dimension: '2d',
  description: 'A dot drifts out, is yanked back by an unseen magnet and snaps into its slot with a ripple.',
  tags: ['magnet', 'snap', 'dock', 'ripple', 'physics'],
  component: MagnetSnap,
};
