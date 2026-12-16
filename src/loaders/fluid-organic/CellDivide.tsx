import { SvgLoader, useUid, fract, easeInOutCubic, clamp, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooGlowFilter, BodyStops, ShadowBlur, attrs, qa, springTo } from './_utils';

const L = 2.6;

/** One cell pinches into two smaller ones that spring apart, hang, then melt back together — turning a quarter each time. */
export function CellDivide(props: LoaderProps) {
  const fid = useUid('cell-f');
  const gid = useUid('cell-g');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const u = fract(t / L);
        // split with springy overshoot, then ease back together
        const s = u < 0.55 ? springTo(clamp((u - 0.06) / 0.42), 6, 9) : 1 - easeInOutCubic(clamp((u - 0.6) / 0.34));
        // nuclei divide a beat ahead of the membrane
        const sn = u < 0.55 ? springTo(clamp(u / 0.34), 6, 9) : 1 - easeInOutCubic(clamp((u - 0.58) / 0.32));
        const axis = (TAU / 4) * (t / L) + 0.4;
        const dx = Math.cos(axis), dy = Math.sin(axis);
        const d = 17 * s, r = 18 - 5.2 * clamp(s); // area roughly conserved: one big → two smaller
        qa(svg, '[data-c]').forEach((c, i) => {
          const k = i ? 1 : -1;
          attrs(c, { cx: 50 + dx * d * k, cy: 50 + dy * d * k, r });
        });
        qa(svg, '[data-n]').forEach((c, i) => {
          const k = i ? 1 : -1;
          const dn = 17 * sn;
          attrs(c, { cx: 50 + dx * dn * k - 2, cy: 50 + dy * dn * k - 2, r: 7 - 1.2 * clamp(sn) });
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={gid} x1="22" y1="18" x2="78" y2="84" gradientUnits="userSpaceOnUse">
              <BodyStops color={color} accent={accent} light={0.35} />
            </linearGradient>
            <radialGradient id={`${gid}n`}>
              <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
              <stop offset="0.6" stopColor={color} stopOpacity="0.55" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </radialGradient>
            <GooGlowFilter id={fid} blur={3.4} sharp={22} shift={-9} glow={5} glowColor={accent} glowOpacity={0.45} bump={3.2} core={0.25} />
            <ShadowBlur id={`${fid}s`} blur={1.2} />
          </defs>
          <g filter={`url(#${fid})`} fill={`url(#${gid})`}>
            <circle data-c="" cx="50" cy="50" r="18" />
            <circle data-c="" cx="50" cy="50" r="18" />
          </g>
          <g fill={`url(#${gid}n)`} filter={`url(#${fid}s)`}>
            <circle data-n="" cx="48" cy="48" r="4.6" />
            <circle data-n="" cx="48" cy="48" r="4.6" />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const cellDivideMeta: LoaderMeta = {
  id: 'fluid-cell-divide',
  name: 'Cell Divide',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A cell pinches into two that spring apart, then melt back together, turning a quarter each time.',
  tags: ['cell', 'mitosis', 'split', 'goo', 'organic'],
  component: CellDivide,
};
