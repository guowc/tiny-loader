import { SvgLoader, useUid, clamp, lerp, easeInOutCubic, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { attrs, easeOutBack, nodes, win } from './_utils';

const CYCLE = 3.6;
const ROW: [number, number][] = [[28, 50], [50, 50], [72, 50]];
const CHECK: [number, number][] = [[27, 52], [43, 67], [74, 35]];
const SEG1 = Math.hypot(CHECK[1][0] - CHECK[0][0], CHECK[1][1] - CHECK[0][1]);
const LEN = SEG1 + Math.hypot(CHECK[2][0] - CHECK[1][0], CHECK[2][1] - CHECK[1][1]);
const D = `M${CHECK[0][0]} ${CHECK[0][1]} L${CHECK[1][0]} ${CHECK[1][1]} L${CHECK[2][0]} ${CHECK[2][1]}`;

/** Three typing dots bounce, snap into place and draw a bold checkmark through themselves, then let go. */
export function SigDotsCheck(props: LoaderProps) {
  const glow = useUid('dc-glow');
  const halo = useUid('dc-halo');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = (t % CYCLE) / CYCLE;
        // phases (fractions of the cycle)
        const toCheck = win(p, 0.36, 0.14); // dots spring into check vertices
        const draw = win(p, 0.47, 0.13); // stroke draws through them
        const undraw = win(p, 0.78, 0.12); // stroke retracts from the start
        const back = win(p, 0.8, 0.16); // dots spring back to the row
        const m = back > 0 ? 1 - easeOutBack(back, 1.6) : easeOutBack(toCheck, 1.9);
        const dots = nodes<SVGCircleElement>(svg, 'd');
        const dglow = nodes<SVGCircleElement>(svg, 'dg');
        const head = easeInOutCubic(draw) * LEN;
        const tail = easeInOutCubic(undraw) * LEN;
        for (let i = 0; i < 3; i++) {
          // typing bounce before snapping (and a soft one after returning)
          const b1 = win(p, 0.02 + i * 0.07, 0.16);
          const bounce = Math.sin(Math.PI * b1) ** 2 * 9;
          const x = lerp(ROW[i][0], CHECK[i][0], m);
          const y = lerp(ROW[i][1] - bounce, CHECK[i][1], m);
          // dot lights up when the stroke reaches it, dims as the stroke leaves
          const at = i === 0 ? 0 : i === 1 ? SEG1 : LEN;
          const lit = clamp((head - at + 4) / 6) * (1 - clamp((tail - at + 2) / 6));
          attrs(dots[i], { cx: x, cy: y });
          attrs(dglow[i], { cx: x, cy: y, opacity: 0.25 + 0.75 * lit });
        }
        const vis = head - tail;
        nodes(svg, 's').forEach((s) =>
          attrs(s, { 'stroke-dasharray': `${Math.max(0.001, vis).toFixed(2)} ${LEN + 10}`, 'stroke-dashoffset': -tail, opacity: vis > 0.2 ? 1 : 0 }),
        );
        const done = win(p, 0.6, 0.05) * (1 - win(p, 0.74, 0.08));
        const pulse = easeInOutSine(done);
        attrs(nodes(svg, 'h')[0], { opacity: 0.35 + 0.65 * pulse, r: 30 + 8 * pulse });
        attrs(nodes(svg, 'all')[0], { transform: `translate(50 50) scale(${1 + 0.06 * Math.sin(Math.PI * win(p, 0.58, 0.14))}) translate(-50 -50)` });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.6" />
            </filter>
            <radialGradient id={halo}>
              <stop offset="0" stopColor={accent} stopOpacity="0.3" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle data-h="" cx="50" cy="52" r="30" fill={`url(#${halo})`} />
          <g data-all="">
            <g filter={`url(#${glow})`}>
              <path data-s="" d={D} fill="none" stroke={accent} strokeWidth="11.2" strokeLinecap="round" strokeLinejoin="round" opacity="0" />
              {ROW.map((_, i) => <circle key={i} data-dg="" r="7" fill={accent} />)}
            </g>
            {ROW.map((_, i) => <circle key={i} data-d="" r="5.6" fill={color} />)}
            <path data-s="" d={D} fill="none" stroke={accent} strokeWidth="11.2" strokeLinecap="round" strokeLinejoin="round" opacity="0" />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const sigDotsCheckMeta: LoaderMeta = {
  id: 'sig-dots-check',
  name: 'Dots to Check',
  category: 'signature',
  renderer: 'svg',
  dimension: '2d',
  description: 'Three typing dots bounce, snap into place and draw a bold checkmark through themselves.',
  tags: ['dots', 'check', 'success', 'typing'],
  component: SigDotsCheck,
};
