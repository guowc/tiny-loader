import { SvgLoader, useUid, type LoaderMeta, type LoaderProps } from '../../lib';

const K = 5 / 2; // 10 petals, closes after 4π
const PERIOD = 4 * Math.PI;
const R = 40;
const CHUNKS = 26;
const PER = 4;
const TRAIL = 2.4; // radians of θ in the bright trail

const pt = (th: number) => {
  const r = R * Math.cos(K * th);
  return `${(50 + r * Math.cos(th)).toFixed(2)},${(50 + r * Math.sin(th)).toFixed(2)}`;
};
const GHOST = 'M' + Array.from({ length: 481 }, (_, i) => pt((i / 480) * PERIOD)).join('L') + 'Z';

/** A rhodonea rose curve traced by a glowing pen whose ink fades behind it. */
export function RhodoneaTrace(props: LoaderProps) {
  const id = useUid('rose');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const head = t * 1.25;
        const ch = svg.querySelectorAll('[data-c]');
        for (let c = 0; c < CHUNKS; c++) {
          const pts: string[] = [];
          for (let j = 0; j <= PER; j++) pts.push(pt(head - TRAIL + ((c * PER + j) / (CHUNKS * PER)) * TRAIL));
          ch[c].setAttribute('points', pts.join(' '));
        }
        const r = R * Math.cos(K * head);
        const x = 50 + r * Math.cos(head), y = 50 + r * Math.sin(head);
        const g = svg.querySelector('[data-head]')!;
        g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
        svg.querySelector('[data-rot]')!.setAttribute('transform', `rotate(${(t * 6) % 360} 50 50)`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={id}>
              <stop offset="0" stopColor={accent} stopOpacity={0.7} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <g data-rot="">
            <path d={GHOST} fill="none" stroke={color} strokeOpacity={0.09} strokeWidth="1.2" />
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {Array.from({ length: CHUNKS }, (_, c) => {
                const k = (c + 1) / CHUNKS;
                return (
                  <polyline
                    key={c}
                    data-c=""
                    points="50,50"
                    stroke={k > 0.6 ? color : accent}
                    strokeOpacity={(k > 0.6 ? k : k * 1.4).toFixed(3)}
                    strokeWidth={(0.6 + 2.6 * k * k).toFixed(2)}
                  />
                );
              })}
            </g>
            <g data-head="">
              <circle r="9" fill={`url(#${id})`} />
              <circle r="2.6" fill={color} />
            </g>
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const rhodoneaTraceMeta: LoaderMeta = {
  id: 'rhodonea-trace',
  name: 'Rhodonea Trace',
  category: 'generative',
  renderer: 'svg',
  dimension: '2d',
  description: 'A ten-petal rose curve traced by a glowing pen whose ink fades behind it.',
  tags: ['rose curve', 'rhodonea', 'math', 'trace'],
  component: RhodoneaTrace,
};
