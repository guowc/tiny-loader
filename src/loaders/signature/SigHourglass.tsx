import { SvgLoader, useUid, clamp, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, easeOutBack, nodes } from './_utils';
import { MatDefs, url, useMat } from './_mat';

const DRAIN = 2.3;
const FLIP = 0.95;
const CYCLE = DRAIN + FLIP;

// One bulb of the glass (top). The bottom bulb is its mirror around y = 50.
const BULB = 'M31 17 L69 17 C69 33 54 43 52 50 L48 50 C46 43 31 33 31 17 Z';
const SAND = 'M33.5 19.5 L66.5 19.5 C66.5 33 53 42 51 49.5 L49 49.5 C47 42 33.5 33 33.5 19.5 Z';
const SAND_B = 'M33.5 80.5 L66.5 80.5 C66.5 67 53 58 51 50.5 L49 50.5 C47 58 33.5 67 33.5 80.5 Z';

/** Sand drains through a bold hourglass, then the glass flips over with a springy overshoot. */
export function SigHourglass(props: LoaderProps) {
  const clipTop = useUid('hg-ct');
  const clipBot = useUid('hg-cb');
  const glow = useUid('hg-glow');
  const halo = useUid('hg-halo');
  const m = useMat('hg');
  const fs = useUid('hg-fs');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const c = t % CYCLE;
        const drain = clamp(c / DRAIN);
        const flip = clamp((c - DRAIN) / FLIP);
        // top surface sinks toward the neck; bottom mound rises
        const a = easeInOutSine(drain) * 0.92 + drain * 0.08;
        const top = 19 + a * 31; // 19 → 50
        const dip = Math.sin(Math.PI * Math.min(1, drain * 1.1)) * 3 * clamp(drain / 0.25);
        attrs(nodes(svg, 'ct')[0], {
          d: `M20 ${top.toFixed(2)} L${(50 - 6).toFixed(2)} ${top.toFixed(2)} L50 ${(top + dip).toFixed(2)} L56 ${top.toFixed(2)} L80 ${top.toFixed(2)} L80 52 L20 52 Z`,
        });
        const L = 84 - a * 46; // mound peak 84 → 38 (bulb fully covered)
        attrs(nodes(svg, 'cb')[0], {
          d: `M20 100 L20 ${(L + 9).toFixed(2)} L50 ${L.toFixed(2)} L80 ${(L + 9).toFixed(2)} L80 100 Z`,
        });
        // falling stream: breaks off at the end of the drain
        const on = drain > 0.02 && drain < 1 ? 1 : 0;
        const y1 = 49 + clamp((drain - 0.9) / 0.1) * (L - 49);
        const y2 = Math.min(L + 1, 81);
        nodes(svg, 'st').forEach((s) =>
          attrs(s, { y1, y2, opacity: on * clamp(drain / 0.06) * clamp((1 - drain) / 0.04), 'stroke-dashoffset': -t * 40 }),
        );
        // flip with overshoot, a small lift while turning
        const r = 180 * easeOutBack(flip, 2.2);
        const lift = Math.sin(Math.PI * Math.min(1, flip * 1.4)) * 3;
        attrs(nodes(svg, 'g')[0], { transform: `translate(0 ${-lift}) rotate(${r.toFixed(2)} 50 50)` });
        const pulse = Math.exp(-Math.pow((flip - 0.45) / 0.25, 2));
        attrs(nodes(svg, 'halo')[0], { opacity: 0.55 + 0.45 * pulse, r: 34 + 6 * pulse });
        attrs(nodes(svg, 'fs')[0], { rx: 24 - 5 * Math.sin(Math.PI * flip), opacity: 1 - 0.4 * Math.sin(Math.PI * flip) });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <clipPath id={clipTop}>
              <path data-ct="" />
            </clipPath>
            <clipPath id={clipBot}>
              <path data-cb="" />
            </clipPath>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity="0.28" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <MatDefs m={m} drop={2} />
          <radialGradient id={fs}>
            <stop offset="0" stopColor="#000" stopOpacity="0.6" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <ellipse data-fs="" cx="50" cy="93" rx="24" ry="3.2" fill={`url(#${fs})`} />
          <circle data-halo="" cx="50" cy="50" r="34" fill={`url(#${halo})`} />
          <g data-g="">
            {/* sand: glow layer + crisp layer */}
            <g filter={`url(#${glow})`} opacity="0.7">
              <path d={SAND} fill={accent} clipPath={`url(#${clipTop})`} />
              <path d={SAND_B} fill={accent} clipPath={`url(#${clipBot})`} />
            </g>
            <path d={SAND} fill={accent} clipPath={`url(#${clipTop})`} />
            <path d={SAND_B} fill={accent} clipPath={`url(#${clipBot})`} />
            <g clipPath={`url(#${clipTop})`}><path d={SAND} fill={url(m.shade)} /></g>
            <g clipPath={`url(#${clipBot})`}><path d={SAND_B} fill={url(m.shade)} /></g>
            <line data-st="" x1="50" x2="50" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 2.2" />
            {/* glass: clear body, fresnel edges, rim light and a specular streak per bulb */}
            {[undefined, 'translate(0 100) scale(1 -1)'].map((tf, i) => (
              <g key={i} transform={tf}>
                <path d={BULB} fill={url(m.glass)} />
                <path d={BULB} fill="none" stroke={color} strokeOpacity="0.55" strokeWidth="2.2" strokeLinejoin="round" />
                <path d={BULB} fill="none" stroke={url(m.rim)} strokeWidth="1.2" strokeLinejoin="round" />
              </g>
            ))}
            <path d="M36 21 C36 29 40 35 45 40" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" filter={url(m.soft)} />
            <path d="M36 79 C36 72 38.5 67 42 63" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.8" strokeLinecap="round" filter={url(m.soft)} />
            {/* end caps: solid rounded bars with shading */}
            {[11.5, 83.5].map((y) => (
              <g key={y}>
                <rect x="23" y={y} width="54" height="5.5" rx="2.75" fill={color} filter={url(m.drop)} />
                <rect x="23" y={y} width="54" height="5.5" rx="2.75" fill={url(m.shade)} />
                <rect x="24" y={y + 0.6} width="52" height="1.6" rx="0.8" fill="#fff" fillOpacity="0.55" />
              </g>
            ))}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const sigHourglassMeta: LoaderMeta = {
  id: 'sig-hourglass',
  name: 'Hourglass',
  category: 'signature',
  renderer: 'svg',
  dimension: '2d',
  description: 'Sand drains through a bold hourglass, then the glass flips over with a springy overshoot.',
  tags: ['hourglass', 'sand', 'flip', 'time'],
  component: SigHourglass,
};
