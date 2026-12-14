import { SvgLoader, easeInOutCubic, pingPong, lerp, fract, type LoaderMeta, type LoaderProps } from '../../lib';

const N = 4;
const STEP = 20.5, FULL = 17;
const ORIGIN = 50 - ((N - 1) * STEP) / 2;
const PERIOD = 2.6;

/** A checkerboard whose two colors trade places: squares melt into dots while dots swell into squares. */
export function CheckerMorph(props: LoaderProps) {
  const cells = Array.from({ length: N * N }, (_, k) => [k % N, Math.floor(k / N)] as const);
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const ph = t / PERIOD;
        const spin = (Math.floor(ph) + easeInOutCubic(fract(ph))) * 90;
        svg.querySelector('[data-rot]')!.setAttribute('transform', `rotate(${spin.toFixed(3)} 50 50)`);
        svg.querySelectorAll<SVGRectElement>('[data-c]').forEach((r, k) => {
          const [i, j] = cells[k];
          const odd = (i + j) % 2 === 1;
          // ripple delay from the center so the swap travels outward
          const d = Math.hypot(i - 1.5, j - 1.5) * 0.06;
          const m0 = pingPong(ph - d);
          const m = odd ? 1 - m0 : m0; // m: 0 = full square, 1 = small dot
          const s = lerp(FULL, 6.5, m);
          const cx = ORIGIN + i * STEP, cy = ORIGIN + j * STEP;
          r.setAttribute('x', (cx - s / 2).toFixed(2));
          r.setAttribute('y', (cy - s / 2).toFixed(2));
          r.setAttribute('width', s.toFixed(2));
          r.setAttribute('height', s.toFixed(2));
          r.setAttribute('rx', lerp(3, s / 2, Math.min(1, m * 1.4)).toFixed(2));
          r.setAttribute('fill-opacity', lerp(0.92, 0.55, m).toFixed(3));
        });
      }}
    >
      {({ color, accent }) => (
        <g data-rot="">
          {cells.map(([i, j], k) => (
            <rect key={k} data-c="" x={ORIGIN + i * STEP - FULL / 2} y={ORIGIN + j * STEP - FULL / 2} width={FULL} height={FULL} fill={(i + j) % 2 ? accent : color} />
          ))}
        </g>
      )}
    </SvgLoader>
  );
}

export const checkerMorphMeta: LoaderMeta = {
  id: 'grid-checker-morph',
  name: 'Checker Morph',
  category: 'grid-matrix',
  renderer: 'svg',
  dimension: '2d',
  description: 'A turning checkerboard whose two colors trade places, squares melting into dots and back.',
  tags: ['checkerboard', 'morph', 'squares', 'circles', 'grid'],
  component: CheckerMorph,
};
