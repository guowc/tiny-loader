import { SvgLoader, useUid, fract, clamp, easeInOutCubic, smoothstep, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooGlowFilter, attrs } from './_utils';

const L = 3;
const FLOW = 0.76;
const GLASS = 'M25 15H75C75 37 55 44 53 50C55 56 75 63 75 85H25C25 63 45 56 47 50C45 44 25 37 25 15Z';

/** Liquid pours through an hourglass in a gooey stream, then the glass flips with a springy half turn. */
export function GooHourglass(props: LoaderProps) {
  const fid = useUid('hg-f');
  const gid = useUid('hg-g');
  const cid = useUid('hg-c');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const u = fract(t / L);
        const e = u < FLOW ? easeInOutCubic(clamp(u / FLOW)) * 0.15 + (u / FLOW) * 0.85 : 1;
        const f = u < FLOW ? 0 : (u - FLOW) / (1 - FLOW);
        // eased half turn with a little settle
        const ang = 180 * easeInOutCubic(clamp(f / 0.8)) + 7 * Math.sin(Math.PI * clamp((f - 0.6) / 0.4)) * (f > 0.6 ? 1 : 0);
        attrs(svg.querySelector('[data-rot]'), { transform: `rotate(${ang.toFixed(2)} 50 50)` });
        // after the flip the pile slides from the cap down to the neck (in glass frame: upward)
        const slide = 8 * smoothstep(0.35, 0.95, f);
        const top = 22 + 28 * e;
        attrs(svg.querySelector('[data-top]'), { y: top, height: Math.max(0, 50 - top) });
        const bot = 86 - 28 * e - slide;
        attrs(svg.querySelector('[data-bot]'), { y: bot, height: 86 - bot - slide + 2 });
        attrs(svg.querySelector('[data-mound]'), { cy: bot + 0.5, ry: 4.5 * e * (1 - f) });
        const on = u > 0.02 && u < FLOW - 0.02 ? 1 : 0;
        attrs(svg.querySelector('[data-stream]'), { y: 47, height: on ? Math.max(0, bot - 47) : 0 });
        // a bead runs down the stream
        const k = fract(t * 2.2);
        attrs(svg.querySelector('[data-bead]'), { cy: 50 + (bot - 50) * k * k, r: on ? 2.6 : 0 });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={gid} x1="0" y1="15" x2="0" y2="85" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={accent} />
              <stop offset="0.5" stopColor={color} />
              <stop offset="1" stopColor={accent} />
            </linearGradient>
            <clipPath id={cid} clipPathUnits="userSpaceOnUse">
              <path d={GLASS} />
            </clipPath>
            <GooGlowFilter id={fid} blur={1.8} sharp={20} shift={-8} glow={3.5} glowColor={accent} glowOpacity={0.55} />
          </defs>
          <g data-rot="">
            <g clipPath={`url(#${cid})`}>
              <g filter={`url(#${fid})`} fill={`url(#${gid})`}>
                <rect data-top="" x="10" y="22" width="80" height="28" />
                <rect data-bot="" x="10" y="86" width="80" height="0" />
                <ellipse data-mound="" cx="50" cy="86" rx="18" ry="0" />
                <rect data-stream="" x="48.5" y="47" width="3" height="0" />
                <circle data-bead="" cx="50" cy="50" r="0" />
              </g>
            </g>
            <path d={GLASS} fill="none" stroke={color} strokeOpacity={0.45} strokeWidth="2.6" strokeLinejoin="round" />
            <rect x="20" y="9" width="60" height="6" rx="3" fill={color} />
            <rect x="20" y="85" width="60" height="6" rx="3" fill={color} />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const gooHourglassMeta: LoaderMeta = {
  id: 'fluid-goo-hourglass',
  name: 'Goo Hourglass',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'Liquid pours through an hourglass in a gooey stream, then the glass flips with a springy half turn.',
  tags: ['hourglass', 'goo', 'liquid', 'flip', 'timer'],
  component: GooHourglass,
};
