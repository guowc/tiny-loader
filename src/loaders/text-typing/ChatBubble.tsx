import { SvgLoader, clamp, fract, lerp, smoothstep, easeInOutCubic, type LoaderMeta, type LoaderProps } from '../../lib';
import { qa } from './_utils';

const X = 16, Y = 30, PAD = 8, ROW = 9, PH = 4.6;
const ROWS = [
  [11, 7, 15, 10],
  [14, 8, 12, 9],
  [10, 13],
];
const WORDS = ROWS.flatMap((r, row) => {
  let x = X + PAD;
  return r.map((w) => {
    const o = { x, y: Y + PAD + row * ROW, w, row };
    x += w + 3;
    return o;
  });
});
const T0 = 0.3, DT = 0.048;
const DOTS_W = 30, DOTS_H = 16, FULL_W = 68;
const P = 4.4;

/** Bubble path with a small top-left "tail" corner. */
const bubble = (w: number, h: number) => {
  const r = Math.min(9, h / 2), r0 = 2.5;
  return `M${X + r0} ${Y} H${X + w - r} A${r} ${r} 0 0 1 ${X + w} ${Y + r} V${Y + h - r} A${r} ${r} 0 0 1 ${X + w - r} ${Y + h} H${X + r} A${r} ${r} 0 0 1 ${X} ${Y + h - r} V${Y + r0} A${r0} ${r0} 0 0 1 ${X + r0} ${Y}Z`;
};

/** A chat reply being generated: typing dots, then the bubble grows as words stream in, then resets. */
export function ChatBubble(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / P);
        const open = easeInOutCubic(smoothstep(0.2, 0.3, p)) * (1 - easeInOutCubic(smoothstep(0.86, 0.98, p)));
        let rowsF = 0;
        ROWS.forEach((_, r) => {
          const k = WORDS.findIndex((w) => w.row === r);
          rowsF += easeInOutCubic(smoothstep(T0 + k * DT - 0.05, T0 + k * DT + 0.03, p));
        });
        const fullH = PAD * 2 + PH + Math.max(0, rowsF - 1) * ROW;
        const w = lerp(DOTS_W, FULL_W, open);
        const h = lerp(DOTS_H, fullH, open);
        qa(svg, '[data-bub]')[0].setAttribute('d', bubble(w, h));
        qa(svg, '[data-grp]')[0].setAttribute('transform', `translate(${(50 - X - w / 2).toFixed(2)} ${(50 - Y - h / 2).toFixed(2)})`);
        const out = 1 - smoothstep(0.84, 0.9, p);
        qa<SVGRectElement>(svg, '[data-w]').forEach((el, k) => {
          const a = smoothstep(T0 + k * DT, T0 + k * DT + 0.06, p) * out;
          el.setAttribute('opacity', a.toFixed(3));
          el.setAttribute('x', (WORDS[k].x - (1 - a) * 2).toFixed(2));
        });
        const dotsOn = 1 - smoothstep(0.18, 0.24, p) + smoothstep(0.94, 1, p);
        qa<SVGCircleElement>(svg, '[data-d]').forEach((d, i) => {
          const ph = fract(t / 1.1 - i * 0.17);
          const hop = ph < 0.45 ? Math.sin((ph / 0.45) * Math.PI) : 0;
          d.setAttribute('cy', (Y + DOTS_H / 2 - hop * 2.2).toFixed(2));
          d.setAttribute('fill-opacity', (clamp(dotsOn) * (0.4 + 0.6 * hop)).toFixed(3));
        });
      }}
    >
      {({ color, accent }) => (
        <g data-grp="">
          <path data-bub="" d={bubble(DOTS_W, DOTS_H)} fill={accent} fillOpacity={0.14} stroke={color} strokeOpacity={0.28} strokeWidth={1.1} />
          {WORDS.map((w, k) => (
            <rect key={k} data-w="" x={w.x} y={w.y} width={w.w} height={PH} rx={PH / 2} fill={k === WORDS.length - 1 ? accent : color} fillOpacity={k === WORDS.length - 1 ? 0.85 : 0.6} opacity={0} />
          ))}
          {[0, 1, 2].map((i) => (
            <circle key={i} data-d="" cx={X + 8 + i * 7} cy={Y + DOTS_H / 2} r={2} fill={color} />
          ))}
        </g>
      )}
    </SvgLoader>
  );
}

export const chatBubbleMeta: LoaderMeta = {
  id: 'chat-bubble',
  name: 'Chat Bubble',
  category: 'text-typing',
  renderer: 'svg',
  dimension: '2d',
  description: 'Typing dots open into a chat bubble that grows as words stream in.',
  tags: ['chat', 'message', 'bubble', 'streaming', 'typing'],
  component: ChatBubble,
};
