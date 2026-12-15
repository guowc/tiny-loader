import { SvgLoader, useUid, pingPong, type LoaderMeta, type LoaderProps } from '../../lib';

const K = 5; // odd k → 5 petals, closes after π
const PERIOD = Math.PI;
const R = 40;
const CHUNKS = 32;
const PER = 4;
const SPEED = 2.2; // head speed, rad of θ per second (constant: the pen never stops)
const LMIN = 0.12;
const LMAX = PERIOD * 0.94;
const CYCLE = 5.2; // trail grows to nearly the full rose, then the tail races to erase it

const xy = (th: number): [number, number] => {
  const r = R * Math.cos(K * th);
  return [50 + r * Math.cos(th - Math.PI / 2), 50 + r * Math.sin(th - Math.PI / 2)];
};
const pt = (th: number) => {
  const [x, y] = xy(th);
  return `${x.toFixed(2)},${y.toFixed(2)}`;
};
const GHOST = 'M' + Array.from({ length: 241 }, (_, i) => pt((i / 240) * PERIOD)).join('L') + 'Z';

/** A five-petal rose: the pen runs on without pause while its ink grows to nearly the whole flower, then erases. */
export function RhodoneaTrace(props: LoaderProps) {
  const id = useUid('rose');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const head = t * SPEED;
        const len = LMIN + (LMAX - LMIN) * pingPong(t / CYCLE);
        const ch = svg.querySelectorAll('[data-c]');
        for (let c = 0; c < CHUNKS; c++) {
          const pts: string[] = [];
          for (let j = 0; j <= PER; j++) pts.push(pt(head - len + ((c * PER + j) / (CHUNKS * PER)) * len));
          ch[c].setAttribute('points', pts.join(' '));
        }
        const [x, y] = xy(head);
        svg.querySelector('[data-head]')!.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <radialGradient id={id}>
              <stop offset="0" stopColor={accent} stopOpacity={0.75} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
            <radialGradient id={`${id}-bg`}>
              <stop offset="0" stopColor={accent} stopOpacity={0.2} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="46" fill={`url(#${id}-bg)`} />
          <path d={GHOST} fill="none" stroke={color} strokeOpacity={0.08} strokeWidth="2" strokeLinejoin="round" />
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {Array.from({ length: CHUNKS }, (_, c) => {
              const k = (c + 1) / CHUNKS;
              return (
                <polyline
                  key={c}
                  data-c=""
                  points="50,50"
                  stroke={k > 0.82 ? accent : color}
                  strokeOpacity={(0.25 + 0.75 * k).toFixed(3)}
                  strokeWidth={(1.4 + 1.9 * k).toFixed(2)}
                />
              );
            })}
          </g>
          <g data-head="">
            <circle r="10" fill={`url(#${id})`} />
            <circle r="3" fill={color} />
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
  description: 'A pen runs a five-petal rose without pause, its ink growing to nearly the full flower then erasing.',
  tags: ['rose curve', 'rhodonea', 'math', 'trace'],
  component: RhodoneaTrace,
};
