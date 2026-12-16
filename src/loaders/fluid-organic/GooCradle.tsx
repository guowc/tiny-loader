import { SvgLoader, useUid, fract, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooGlowFilter, BodyStops, ShadowBlur, attrs, qa } from './_utils';

const L = 1.7;
const XS = [26.5, 42.2, 57.8, 73.5];
const Y = 56, LEN = 34, R = 7.4;
const SWING = 0.56;

/** A liquid Newton's cradle: the end drops swing out on taffy necks, snap free, and clack back into the row. */
export function GooCradle(props: LoaderProps) {
  const fid = useUid('cradle-f');
  const gid = useUid('cradle-g');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const u = fract(t / L);
        // pendulum: slow at the apex, fast through the bottom
        const left = u < 0.5 ? -SWING * Math.sin((Math.PI * u) / 0.5) : 0;
        const right = u >= 0.5 ? SWING * Math.sin((Math.PI * (u - 0.5)) / 0.5) : 0;
        // impact shiver through the middle balls
        const hit = (x: number) => Math.exp(-x * 14) * Math.sin(x * 40);
        const shL = hit(u), shR = hit(fract(u - 0.5));
        const balls = qa(svg, '[data-b]');
        balls.forEach((b, i) => {
          let x = XS[i], y = Y;
          if (i === 0) {
            x = XS[0] + LEN * Math.sin(left);
            y = Y - LEN + LEN * Math.cos(left);
          } else if (i === 3) {
            x = XS[3] + LEN * Math.sin(right);
            y = Y - LEN + LEN * Math.cos(right);
          } else {
            x += 0.9 * (shL - shR);
          }
          // stretch along the swing at speed
          const sp = i === 0 ? Math.abs(Math.cos((Math.PI * u) / 0.5)) * (u < 0.5 ? 1 : 0) : i === 3 ? Math.abs(Math.cos((Math.PI * (u - 0.5)) / 0.5)) * (u >= 0.5 ? 1 : 0) : 0;
          attrs(b, { cx: x, cy: y, rx: R * (1 + 0.1 * sp), ry: R * (1 - 0.06 * sp) });
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={gid} x1="30" y1="30" x2="70" y2="72" gradientUnits="userSpaceOnUse">
              <BodyStops color={color} accent={accent} light={0.4} />
            </linearGradient>
            <GooGlowFilter id={fid} blur={2.8} sharp={22} shift={-9} glow={4} glowColor={accent} glowOpacity={0.4} bump={2.4} />
            <ShadowBlur id={`${fid}s`} blur={1.8} />
          </defs>
          <ellipse cx="50" cy={Y + R + 6} rx="30" ry="2.2" fill="#000" opacity="0.38" filter={`url(#${fid}s)`} />
          <g filter={`url(#${fid})`} fill={`url(#${gid})`}>
            {XS.map((x, i) => (
              <ellipse key={i} data-b="" cx={x} cy={Y} rx={R} ry={R} />
            ))}
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const gooCradleMeta: LoaderMeta = {
  id: 'fluid-goo-cradle',
  name: 'Goo Cradle',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: "A liquid Newton's cradle: end drops swing out on taffy necks and clack back into the row.",
  tags: ['newton', 'cradle', 'goo', 'pendulum', 'drops'],
  component: GooCradle,
};
