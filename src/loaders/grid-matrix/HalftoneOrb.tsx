import { SvgLoader, mix, TAU, type LoaderMeta, type LoaderProps } from '../../lib';

const R = 40;
const SP = 6.4; // lattice spacing
const PERIOD = 3.6;

const DOTS: [number, number][] = (() => {
  const out: [number, number][] = [];
  const rowH = SP * Math.sqrt(3) / 2;
  for (let j = -8; j <= 8; j++)
    for (let i = -8; i <= 8; i++) {
      const x = i * SP + (j % 2 ? SP / 2 : 0), y = j * rowH;
      if (x * x + y * y <= (R - 1.5) ** 2) out.push([x, y]);
    }
  return out;
})();

/** A halftone sphere: dot sizes trace the shading of an orb as its light source circles around it. */
export function HalftoneOrb(props: LoaderProps) {
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const a = (t / PERIOD) * TAU;
        let lx = Math.cos(a) * 0.75, ly = Math.sin(a) * 0.45 - 0.25, lz = 0.6;
        const ll = Math.hypot(lx, ly, lz);
        lx /= ll; ly /= ll; lz /= ll;
        const nodes = svg.querySelectorAll<SVGCircleElement>('[data-d]');
        DOTS.forEach(([x, y], k) => {
          const nx = x / R, ny = y / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const lam = Math.max(0, nx * lx + ny * ly + nz * lz);
          const rim = Math.pow(1 - nz, 3) * 0.35;
          const v = Math.min(1, lam ** 1.3 + rim * (1 - lam));
          const n = nodes[k];
          n.setAttribute('r', (0.35 + (SP * 0.42) * v).toFixed(2));
          n.setAttribute('fill-opacity', (0.25 + 0.75 * v).toFixed(3));
          (n.nextSibling as SVGCircleElement).setAttribute('r', (0.35 + SP * 0.42 * v).toFixed(2));
          (n.nextSibling as SVGCircleElement).setAttribute('fill-opacity', Math.max(0, (v - 0.55) / 0.45).toFixed(3));
        });
      }}
    >
      {({ color, accent }) => (
        <>
          <circle cx="50" cy="50" r={R + 1.5} fill="none" stroke={color} strokeOpacity={0.1} strokeWidth="1" />
          {DOTS.map(([x, y], k) => (
            <g key={k}>
              <circle data-d="" cx={50 + x} cy={50 + y} r="1" fill={color} />
              <circle cx={50 + x} cy={50 + y} r="1" fill={mix(accent, '#ffffff', 0.1)} fillOpacity={0} />
            </g>
          ))}
        </>
      )}
    </SvgLoader>
  );
}

export const halftoneOrbMeta: LoaderMeta = {
  id: 'grid-halftone-orb',
  name: 'Halftone Orb',
  category: 'grid-matrix',
  renderer: 'svg',
  dimension: 'pseudo-3d',
  description: 'A halftone dot lattice shades a sphere as its light source circles around it.',
  tags: ['halftone', 'dots', 'sphere', 'light', 'print'],
  component: HalftoneOrb,
};
