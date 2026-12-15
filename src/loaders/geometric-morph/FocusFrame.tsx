import { SvgLoader, useUid, fract, lerp, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack, win, nodes, attrs } from './_utils';

const PERIOD = 2.4;

/** Four corner brackets snap in on a dot, which swells into a solid square as the corners join into one frame. */
export function FocusFrame(props: LoaderProps) {
  const glow = useUid('focus-glow');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const c = t / PERIOD;
        const k = Math.floor(c);
        const p = fract(c);
        const snap = easeOutBack(win(p, 0.04, 0.34), 2.2);
        const join = easeInOutCubic(win(p, 0.3, 0.2));
        const release = easeInOutCubic(win(p, 0.68, 0.3));
        const inn = snap * (1 - release);
        const H = lerp(37, 25, inn);
        const arm = lerp(9, H, join * (1 - release));
        const r = 6;
        const rot = (k + easeInOutCubic(win(p, 0.04, 0.5))) * 90;
        const brackets = nodes(svg, 'b');
        for (let i = 0; i < 4; i++) {
          // corner at (-H,-H) rotated by i*90
          const d = `M${-H} ${(-H + arm).toFixed(2)}L${-H} ${-H + r}Q${-H} ${-H} ${-H + r} ${-H}L${(-H + arm).toFixed(2)} ${-H}`;
          attrs(brackets[i], { d, transform: `translate(50 50) rotate(${(rot + i * 90).toFixed(3)})` });
        }
        const glowB = nodes(svg, 'gb');
        glowB.forEach((n, i) => attrs(n, { d: brackets[i].getAttribute('d') || '', transform: brackets[i].getAttribute('transform') || '', opacity: 0.25 + 0.5 * join * (1 - release) }));
        const fill = easeOutBack(win(p, 0.22, 0.3), 1.6) * (1 - easeInOutCubic(win(p, 0.6, 0.3)));
        const s = lerp(5, 2 * (H - 6.5), Math.max(0, fill));
        const sq = nodes(svg, 'sq');
        sq.forEach((n) => attrs(n, { x: 50 - s / 2, y: 50 - s / 2, width: s, height: s, rx: lerp(2.5, 6, Math.min(1, Math.max(0, fill))), transform: `rotate(${rot.toFixed(3)} 50 50)` }));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>
          <g filter={`url(#${glow})`}>
            <rect data-sq="" fill={accent} opacity="0.75" />
            {Array.from({ length: 4 }, (_, i) => <path key={i} data-gb="" fill="none" stroke={accent} strokeWidth="6" strokeLinecap="round" />)}
          </g>
          <rect data-sq="" fill={accent} />
          {Array.from({ length: 4 }, (_, i) => <path key={i} data-b="" fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />)}
        </>
      )}
    </SvgLoader>
  );
}

export const focusFrameMeta: LoaderMeta = {
  id: 'geo-focus-frame',
  name: 'Focus Frame',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'Four corner brackets snap in on a dot that swells into a square as the corners join into one frame.',
  tags: ['brackets', 'focus', 'frame', 'square'],
  component: FocusFrame,
};
