import { SvgLoader, clamp, fract, smoothstep, easeInOutSine, type LoaderMeta, type LoaderProps } from '../../lib';
import { qa } from './_utils';

const X0 = 18;
const LINES = [64, 56, 62, 34];
const Y = [30, 43, 56, 69];
const H = 5.2;
const TOTAL = LINES.reduce((a, b) => a + b, 0);
const P = 3.8;

/** A caret streams skeleton text line by line in bursts, blinks when done, then the block fades away. */
export function StreamingLines(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const p = fract(t / P);
        // bursty pace: progress with a ripple so tokens arrive in clumps
        const lin = clamp((p - 0.04) / 0.7);
        const s = clamp(lin + 0.025 * Math.sin(lin * 42)) * TOTAL;
        const fade = 1 - smoothstep(0.84, 0.97, p);
        const bars = qa<SVGRectElement>(svg, '[data-l]');
        const fresh = qa<SVGRectElement>(svg, '[data-f]');
        let acc = 0, cx = X0, cy = Y[0];
        LINES.forEach((len, i) => {
          const wv = clamp(s - acc, 0, len);
          bars[i].setAttribute('width', wv.toFixed(2));
          bars[i].setAttribute('opacity', fade.toFixed(3));
          const fw = Math.min(12, wv);
          const live = wv > 0 ? 1 - smoothstep(0, 6, s - acc - len) : 0;
          const end = i === LINES.length - 1 ? 1 - smoothstep(0.74, 0.82, p) : 1;
          fresh[i].setAttribute('x', (X0 + wv - fw).toFixed(2));
          fresh[i].setAttribute('width', fw.toFixed(2));
          fresh[i].setAttribute('opacity', (live * end * fade).toFixed(3));
          if (s > acc) {
            cx = X0 + wv;
            cy = Y[i];
          }
          acc += len;
        });
        const typing = p > 0.03 && p < 0.75;
        const blink = typing ? 1 : 0.5 + 0.5 * Math.cos(((p - 0.75) * P * Math.PI * 2) / 0.9);
        const caretIn = smoothstep(0, 0.04, p);
        const caret = qa<SVGRectElement>(svg, '[data-c]')[0];
        caret.setAttribute('x', (cx + 1.6).toFixed(2));
        caret.setAttribute('y', (cy - 2.6).toFixed(2));
        caret.setAttribute('opacity', (easeInOutSine(blink) * fade * caretIn).toFixed(3));
      }}
    >
      {({ color, accent }) => (
        <>
          {LINES.map((_, i) => (
            <rect key={i} data-l="" x={X0} y={Y[i]} width={0} height={H} rx={H / 2} fill={color} fillOpacity={0.3} />
          ))}
          {LINES.map((_, i) => (
            <rect key={`f${i}`} data-f="" x={X0} y={Y[i]} width={0} height={H} rx={H / 2} fill={accent} opacity={0} />
          ))}
          <rect data-c="" x={X0} y={Y[0] - 2.6} width={2.2} height={H + 5.2} rx={1.1} fill={accent} opacity={0} />
        </>
      )}
    </SvgLoader>
  );
}

export const streamingLinesMeta: LoaderMeta = {
  id: 'streaming-lines',
  name: 'Streaming Lines',
  category: 'text-typing',
  renderer: 'svg',
  dimension: '2d',
  description: 'A caret streams skeleton text line by line in bursts, then blinks and fades.',
  tags: ['caret', 'streaming', 'skeleton', 'typing'],
  component: StreamingLines,
};
