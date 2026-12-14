import { SvgLoader, clamp, fract, smoothstep, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { easeOutBack, qa } from './_utils';

const B = [
  { x: 22, y: 81, r: 3.6 },
  { x: 31, y: 67, r: 5.6 },
  { x: 43, y: 53, r: 7.8 },
  { x: 65, y: 35, r: 18 },
];
const P = 3.4;

/** Thought bubbles pop up one after another and swell into a bubble where dots are thinking. */
export function ReasoningChain(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / P);
        const bubbles = qa<SVGGElement>(svg, '[data-bub]');
        const dots = qa<SVGCircleElement>(svg, '[data-dot]');
        B.forEach((b, i) => {
          const tin = clamp((p - (0.03 + i * 0.09)) / 0.16);
          const tout = smoothstep(0.78 + (3 - i) * 0.045, 0.88 + (3 - i) * 0.045, p);
          const s = easeOutBack(tin, 2.2) * (1 - tout * 0.6);
          const o = clamp(tin * 3) * (1 - tout);
          bubbles[i].setAttribute('transform', `translate(${b.x} ${b.y}) scale(${Math.max(0.001, s)})`);
          bubbles[i].setAttribute('opacity', o.toFixed(3));
        });
        const on = smoothstep(0.38, 0.46, p) * (1 - smoothstep(0.74, 0.8, p));
        dots.forEach((d, i) => {
          const ph = fract(t / 1.1 - i * 0.16);
          const hop = ph < 0.5 ? easeInOutSine(1 - Math.abs(ph * 4 - 1)) : 0;
          d.setAttribute('cy', (B[3].y - hop * 3.4).toFixed(2));
          d.setAttribute('fill-opacity', ((0.45 + 0.55 * hop) * on).toFixed(3));
        });
      }}
    >
      {({ color, accent }) => (
        <>
          {B.map((b, i) => (
            <g key={i} data-bub="" opacity={0}>
              <circle r={b.r} fill={accent} fillOpacity={i === 3 ? 0.16 : 0.22} stroke={color} strokeOpacity={0.55} strokeWidth={i === 3 ? 1.8 : 1.4} />
              {i === 3 && <circle r={b.r - 4} fill={accent} fillOpacity={0.1} />}
            </g>
          ))}
          {[-7, 0, 7].map((dx, i) => (
            <circle key={i} data-dot="" cx={B[3].x + dx} cy={B[3].y} r={2.6} fill={color} fillOpacity={0} />
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const reasoningChainMeta: LoaderMeta = {
  id: 'reasoning-chain',
  name: 'Reasoning Chain',
  category: 'ai-thinking',
  renderer: 'svg',
  dimension: '2d',
  description: 'Thought bubbles pop up in a chain and swell into a bubble of hopping dots.',
  tags: ['thought', 'bubbles', 'reasoning', 'dots'],
  component: ReasoningChain,
};
