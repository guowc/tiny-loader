import { SvgLoader, useUid, fract, clamp, easeInOutCubic, smoothstep, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooGlowFilter, BodyStops, ShadowBlur, attrs, qa } from './_utils';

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
        qa(svg, '[data-rot]').forEach((g) => attrs(g, { transform: `rotate(${ang.toFixed(2)} 50 50)` }));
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
            <linearGradient id={gid} x1="30" y1="20" x2="70" y2="86" gradientUnits="userSpaceOnUse">
              <BodyStops color={color} accent={accent} light={0.4} dark={0.3} />
            </linearGradient>
            {/* 180°-symmetric shading so the flip loops seamlessly */}
            <linearGradient id={`${gid}c`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.55" />
              <stop offset="0.5" stopColor="#ffffff" />
              <stop offset="1" stopColor={color} stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id={`${gid}s`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={color} stopOpacity="0.8" />
              <stop offset="0.5" stopColor={color} stopOpacity="0.3" />
              <stop offset="1" stopColor={color} stopOpacity="0.8" />
            </linearGradient>
            <ShadowBlur id={`${fid}s`} blur={1.8} />
            <clipPath id={cid} clipPathUnits="userSpaceOnUse">
              <path d={GLASS} />
            </clipPath>
            <GooGlowFilter id={fid} blur={1.8} sharp={20} shift={-8} glow={3.5} glowColor={accent} glowOpacity={0.55} />
          </defs>
          <ellipse cx="50" cy="94.5" rx="26" ry="2" fill="#000" opacity="0.4" filter={`url(#${fid}s)`} />
          <g data-rot="">
            <path d={GLASS} fill={color} fillOpacity={0.05} />
          </g>
          {/* filter outside the rotation so the light stays top-left */}
          <g filter={`url(#${fid})`}>
          <g data-rot="">
            <g clipPath={`url(#${cid})`}>
              <g fill={`url(#${gid})`}>
                <rect data-top="" x="10" y="22" width="80" height="28" />
                <rect data-bot="" x="10" y="86" width="80" height="0" />
                <ellipse data-mound="" cx="50" cy="86" rx="18" ry="0" />
                <rect data-stream="" x="48.5" y="47" width="3" height="0" />
                <circle data-bead="" cx="50" cy="50" r="0" />
              </g>
            </g>
          </g>
          </g>
          <g data-rot="">
            <path d={GLASS} fill="none" stroke={`url(#${gid}s)`} strokeWidth="3" strokeLinejoin="round" />
            <path d="M30 19 C30.5 29 37 36 42 40.5M70 81 C69.5 71 63 64 58 59.5" fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth="1.8" strokeLinecap="round" />
            <rect x="20" y="8" width="60" height="7" rx="3.5" fill={`url(#${gid}c)`} />
            <rect x="20" y="85" width="60" height="7" rx="3.5" fill={`url(#${gid}c)`} />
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
