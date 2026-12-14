import { SvgLoader, useUid, easeInOutCubic, lerp, TAU, type LoaderMeta, type LoaderProps } from '../../lib';
import { closedPath, polyRadius } from './_utils';

const SHAPES = [3, 4, 5, 6, 0]; // 0 = circle
const N = 96;
const STAGE = 0.95; // seconds per shape
const R = 32;

function shapePath(t: number, buf: number[]) {
  const s = t / STAGE;
  const i = Math.floor(s);
  const f = s - i;
  const e = easeInOutCubic(Math.min(1, Math.max(0, (f - 0.3) / 0.7)));
  const a = SHAPES[((i % SHAPES.length) + SHAPES.length) % SHAPES.length];
  const b = SHAPES[(((i + 1) % SHAPES.length) + SHAPES.length) % SHAPES.length];
  // continuous slow rotation + a small eased twist on each morph
  const rot = t * 0.35 + (i + e) * (TAU / 15);
  for (let k = 0; k < N; k++) {
    const th = (k / N) * TAU;
    // circle slightly smaller so perceived size stays even
    const ra = a === 0 ? 0.86 : polyRadius(a, th);
    const rb = b === 0 ? 0.86 : polyRadius(b, th);
    const r = lerp(ra, rb, e) * R;
    buf[k * 2] = 50 + Math.cos(th + rot) * r;
    buf[k * 2 + 1] = 50 + Math.sin(th + rot) * r;
  }
  return closedPath(buf);
}

/** A regular polygon that gains a side each beat (triangle → … → circle) with radial vertex interpolation. */
export function PolygonMorph(props: LoaderProps) {
  const id = useUid('pmorph');
  const buf: number[] = new Array(N * 2).fill(0);
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        svg.querySelector('[data-main]')!.setAttribute('d', shapePath(t, buf));
        svg.querySelector('[data-echo]')!.setAttribute('d', shapePath(Math.max(0, t - 0.16), buf));
        svg.querySelector('[data-echo2]')!.setAttribute('d', shapePath(Math.max(0, t - 0.32), buf));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={id} x1="0.1" y1="0" x2="0.9" y2="1">
              <stop offset="0" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
            <radialGradient id={`${id}-f`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor={accent} stopOpacity={0.28} />
              <stop offset="1" stopColor={accent} stopOpacity={0.02} />
            </radialGradient>
          </defs>
          <path data-echo2="" fill="none" stroke={accent} strokeOpacity={0.12} strokeWidth="2" strokeLinejoin="round" />
          <path data-echo="" fill="none" stroke={accent} strokeOpacity={0.26} strokeWidth="2.5" strokeLinejoin="round" />
          <path data-main="" fill={`url(#${id}-f)`} stroke={`url(#${id})`} strokeWidth="5" strokeLinejoin="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const polygonMorphMeta: LoaderMeta = {
  id: 'geo-polygon-morph',
  name: 'Polygon Morph',
  category: 'geometric-morph',
  renderer: 'svg',
  dimension: '2d',
  description: 'A shape gains a side every beat, triangle through hexagon to circle, with trailing echoes.',
  tags: ['polygon', 'morph', 'shape', 'echo'],
  component: PolygonMorph,
};
