import { SvgLoader, useUid, fract, clamp, easeInOutSine, smoothstep, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooGlowFilter, BodyStops, ShadowBlur, attrs, closedSmoothPath, qa, springTo } from './_utils';

const L = 2;
const BASE = 80;
const M = 11; // dome points
const pts = new Float32Array((M + 2) * 2);

/** A little slime squishes down with happy closed eyes, boings back up with a wobble and leans side to side. */
export function SlimeBuddy(props: LoaderProps) {
  const fid = useUid('slime-f');
  const gid = useUid('slime-g');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const u = fract(t / L);
        // squish down, then spring back with overshoot (negative = stretched tall)
        const s = u < 0.28 ? easeInOutSine(u / 0.28) : 1 - springTo(clamp((u - 0.28) / 0.72), 5, 13);
        const H = 42 * (1 - 0.24 * s), W = 29 * (1 + 0.17 * s);
        const lean = 5 * Math.sin((u + 0.1) * Math.PI * 2) * (1 - 0.5 * s);
        for (let i = 0; i < M; i++) {
          const th = (i / (M - 1)) * Math.PI;
          const sy = Math.pow(Math.sin(th), 0.75);
          pts[i * 2] = 50 + W * Math.cos(th) * (1 - 0.06 * sy) + lean * sy * sy;
          pts[i * 2 + 1] = BASE - H * sy;
        }
        pts[M * 2] = 50 - W * 0.6;
        pts[M * 2 + 1] = BASE + 1.5;
        pts[M * 2 + 2] = 50 + W * 0.6;
        pts[M * 2 + 3] = BASE + 1.5;
        attrs(svg.querySelector('[data-body]'), { d: closedSmoothPath(pts) });
        const ey = BASE - H * 0.55, ex = 8.5 * (W / 29);
        const shut = smoothstep(0.45, 0.85, s);
        qa(svg, '[data-eye]').forEach((e, i) => {
          attrs(e, { cx: 50 + (i ? ex : -ex) + lean * 0.6, cy: ey, ry: Math.max(0.6, 4.6 * (1 - shut)) });
        });
        attrs(svg.querySelector('[data-hl]'), { cx: 50 - W * 0.45 + lean * 0.8, cy: BASE - H * 0.78 });
        attrs(svg.querySelector('[data-sh]'), { rx: W * 1.05 });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={gid} x1="28" y1="34" x2="72" y2="84" gradientUnits="userSpaceOnUse">
              <BodyStops color={color} accent={accent} light={0.45} dark={0.35} />
            </linearGradient>
            <GooGlowFilter id={fid} blur={0.8} sharp={12} shift={-5} glow={4} glowColor={accent} glowOpacity={0.45} bump={3.4} core={0.4} />
            <ShadowBlur id={`${fid}s`} blur={1.8} />
          </defs>
          <ellipse data-sh="" cx="50" cy={BASE + 2.5} rx="30" ry="3" fill="#000" opacity="0.45" filter={`url(#${fid}s)`} />
          <path data-body="" fill={`url(#${gid})`} filter={`url(#${fid})`} />
          <ellipse data-hl="" cx="38" cy="47" rx="5" ry="3" fill="#fff" fillOpacity="0.5" transform="rotate(-30 38 47)" />
          <ellipse data-eye="" cx="42" cy="58" rx="3.2" ry="4.6" fill="#15151d" />
          <ellipse data-eye="" cx="58" cy="58" rx="3.2" ry="4.6" fill="#15151d" />
        </>
      )}
    </SvgLoader>
  );
}

export const slimeBuddyMeta: LoaderMeta = {
  id: 'fluid-slime-buddy',
  name: 'Slime Buddy',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A little slime squishes down with happy closed eyes, boings back up with a wobble and leans side to side.',
  tags: ['slime', 'character', 'squish', 'cute', 'goo'],
  component: SlimeBuddy,
};
