import { SvgLoader, useUid, fract, clamp, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { GlowFilter, BodyStops, ShadowBlur, attrs } from './_utils';

const L = 1.5;
const S = 34; // cube size
const FLOOR = 82;
const H = 30; // hop height

/** A jelly cube crouches, hops with a quarter turn, lands with a squash and jiggles itself still. */
export function JellyCube(props: LoaderProps) {
  const fid = useUid('jcube-f');
  const gid = useUid('jcube-g');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const u = fract(t / L);
        let y = 0, sx = 1, sy = 1, rot = 0, skew = 0;
        if (u < 0.16) {
          // crouch (continues the settle from the last landing)
          const c = easeInOutSine(u / 0.16);
          sy = 1 - 0.2 * c;
          sx = 1 + 0.14 * c;
        } else if (u < 0.6) {
          const a = (u - 0.16) / 0.44;
          y = -H * 4 * a * (1 - a);
          const v = 1 - 2 * a; // vertical speed
          sy = 1 + 0.16 * Math.abs(v) * (a < 0.5 ? 1 : 0.6);
          sx = 1 / sy;
          if (a < 0.08) { const k = a / 0.08; sy = 0.8 + (sy - 0.8) * k; sx = 1.14 + (sx - 1.14) * k; }
          rot = 90 * easeInOutSine(a);
        } else {
          // land: squash then damped jiggle
          const a = (u - 0.6) / 0.4;
          const j = Math.exp(-a * 5) * Math.cos(a * 22);
          sy = 1 - 0.24 * j;
          sx = 1 + 0.18 * j;
          skew = 7 * Math.exp(-a * 5) * Math.sin(a * 17);
          rot = 90;
        }
        const cy = FLOOR + y;
        attrs(svg.querySelector('[data-c]'), {
          transform: `translate(50 ${cy.toFixed(2)}) skewX(${skew.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 ${(-S / 2).toFixed(2)}) rotate(${rot.toFixed(2)})`,
        });
        const lift = clamp(-y / H);
        attrs(svg.querySelector('[data-sh]'), { rx: 20 * sx * (1 - 0.4 * lift), opacity: 0.5 * (1 - 0.6 * lift) });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            {/* centred so the 90° hop is seamless; the fixed light comes from the filter */}
            <radialGradient id={gid} cx="0" cy="0" r="25" gradientUnits="userSpaceOnUse">
              <BodyStops color={color} accent={accent} light={0.4} dark={0.4} />
            </radialGradient>
            <GlowFilter id={fid} glow={4} glowColor={accent} glowOpacity={0.45} bump={3.4} core={0.45} />
            <ShadowBlur id={`${fid}s`} blur={1.8} />
          </defs>
          <ellipse data-sh="" cx="50" cy={FLOOR + 2} rx="20" ry="2.6" fill="#000" opacity="0.45" filter={`url(#${fid}s)`} />
          <g filter={`url(#${fid})`}>
            <g data-c="">
              <rect x={-S / 2} y={-S / 2} width={S} height={S} rx="10" fill={`url(#${gid})`} fillOpacity="0.96" />
            </g>
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const jellyCubeMeta: LoaderMeta = {
  id: 'fluid-jelly-cube',
  name: 'Jelly Cube',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A jelly cube crouches, hops with a quarter turn, lands with a squash and jiggles itself still.',
  tags: ['jelly', 'cube', 'bounce', 'squash', 'wobble'],
  component: JellyCube,
};
