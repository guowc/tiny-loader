import { SvgLoader, useUid, clamp, easeInOutCubic, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, easeOutBack, nodes, spring, win } from './_utils';
import { MatDefs, url, useMat } from './_mat';

const CYCLE = 3.4;
const BULB = 'M41 66 C41 58 27 54 27 39 A23 23 0 1 1 73 39 C73 54 59 58 59 66 Z';
const FIL = 'M45 66 L45 52 L41 44 C43 40 47 41 47.5 45 C48 49 52 49 52.5 45 C53 41 57 40 59 44 L55 52 L55 66';
const RAYS = [-150, -120, -90, -60, -30];

/** A filament draws itself inside a bold bulb, then the bulb ignites with a springy glow and rays. */
export function SigIdeaBulb(props: LoaderProps) {
  const glow = useUid('ib-glow');
  const halo = useUid('ib-halo');
  const m = useMat('ib');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = (t % CYCLE) / CYCLE;
        const draw = easeInOutCubic(win(p, 0.04, 0.3));
        const ign = win(p, 0.34, 0.26);
        const off = easeInOutSine(win(p, 0.78, 0.18));
        const undraw = easeInOutCubic(win(p, 0.8, 0.16));
        const light = clamp(spring(ign, 5.5, 0.35), 0, 1.3) * (1 - off);
        const breathe = 1 + 0.06 * Math.sin(Math.PI * 2 * win(p, 0.55, 0.25)) * (1 - off);
        const L = 100;
        nodes(svg, 'f').forEach((n) =>
          attrs(n, { 'stroke-dasharray': `${(Math.max(0.001, draw - undraw) * L).toFixed(2)} ${L * 2}`, 'stroke-dashoffset': -undraw * L }),
        );
        attrs(nodes(svg, 'fg')[0], { opacity: 0.3 + 0.7 * clamp(light) });
        attrs(nodes(svg, 'fill')[0], { 'fill-opacity': 0.04 + 0.26 * clamp(light) });
        attrs(nodes(svg, 'h')[0], { opacity: clamp(light) * breathe, r: 30 + 14 * light * breathe });
        const rp = easeOutBack(win(p, 0.4, 0.18), 2.4) * (1 - off);
        nodes(svg, 'ray').forEach((r, i) => {
          const a = (RAYS[i] * Math.PI) / 180;
          const r1 = 27.5 + 2 * rp, r2 = 27.5 + 7 * rp;
          attrs(r, {
            x1: 50 + Math.cos(a) * r1, y1: 39 + Math.sin(a) * r1,
            x2: 50 + Math.cos(a) * r2, y2: 39 + Math.sin(a) * r2,
            opacity: clamp(rp * 1.5),
          });
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.6" />
            </filter>
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity="0.55" />
              <stop offset="0.5" stopColor={accent} stopOpacity="0.18" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle data-h="" cx="50" cy="40" r="30" fill={`url(#${halo})`} />
          <MatDefs m={m} drop={2} />
          {/* glass bulb: tinted body lit from within, fresnel edges, rim light and a curved specular streak */}
          <path d={BULB} fill={color} fillOpacity="0.07" />
          <path data-fill="" d={BULB} fill={accent} />
          <path d={BULB} fill={url(m.glass)} />
          <path d={BULB} fill={url(m.shade)} opacity="0.5" />
          <path d={BULB} fill="none" stroke={color} strokeOpacity="0.6" strokeWidth="2.4" strokeLinejoin="round" />
          <path d={BULB} fill="none" stroke={url(m.rim)} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M33.5 30 C35 24 39.5 20 45 18.5" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="2.6" strokeLinecap="round" filter={url(m.soft)} />
          <ellipse cx="32.6" cy="36" rx="1.5" ry="2.2" fill="#fff" fillOpacity="0.6" filter={url(m.soft)} />
          <g filter={`url(#${glow})`} data-fg="">
            <path data-f="" d={FIL} pathLength={100} fill="none" stroke={accent} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <path data-f="" d={FIL} pathLength={100} fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          {/* metal screw base: solid shaded bands */}
          <g filter={url(m.drop)}>
            {[[38.5, 68.6, 23, 5.6], [40.5, 74.8, 19, 5.4], [45, 80.6, 10, 4.6]].map(([x, y, w, h], i) => (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={color} />
                <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={url(m.shade)} />
                <rect x={x + 1.4} y={y + 0.7} width={w - 2.8} height={1.3} rx="0.65" fill="#fff" fillOpacity="0.6" />
              </g>
            ))}
          </g>
          <g stroke={accent} strokeWidth="2.8" strokeLinecap="round">
            {RAYS.map((_, i) => <line key={i} data-ray="" />)}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const sigIdeaBulbMeta: LoaderMeta = {
  id: 'sig-idea-bulb',
  name: 'Idea Bulb',
  category: 'signature',
  renderer: 'svg',
  dimension: '2d',
  description: 'A filament draws itself inside a bold bulb, then the bulb ignites with a springy glow and rays.',
  tags: ['bulb', 'idea', 'glow', 'filament'],
  component: SigIdeaBulb,
};
