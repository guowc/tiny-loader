import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { glow, keplerE, sphere, trail } from './_utils';

const P = 2.2;
const E = 0.5;
const M1 = 1, M2 = 0.62;

/** Two glossy spheres waltz round their shared centre of mass, swinging close with a glowing tidal bridge, then apart. */
export const BinaryWaltz = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, a = w * 0.42;
      const b = a * Math.sqrt(1 - E * E);
      // the line of apsides precesses a third of a turn per orbit, so the dance rotates
      const rel = (tt: number): [number, number] => {
        const Ea = keplerE(TAU * (tt / P), E);
        const x = a * (Math.cos(Ea) - E), y = b * Math.sin(Ea);
        const pr = (TAU / 3) * (tt / P) - Math.PI / 2;
        return [x * Math.cos(pr) - y * Math.sin(pr), x * Math.sin(pr) + y * Math.cos(pr)];
      };
      const m = M1 + M2;
      const p1 = (tt: number): [number, number] => {
        const [x, y] = rel(tt);
        return [cx - (x * M2) / m, cy - (y * M2) / m];
      };
      const p2 = (tt: number): [number, number] => {
        const [x, y] = rel(tt);
        return [cx + (x * M1) / m, cy + (y * M1) / m];
      };
      const [x1, y1] = p1(t), [x2, y2] = p2(t);
      const d = Math.hypot(x2 - x1, y2 - y1) / (a * (1 + E));
      const close = Math.pow(Math.max(0, 1 - (d - 0.33) / 0.5), 2.2);

      trail(ctx, p1, t, 0.42, w * 0.07, accent, color, 26, 0.6);
      trail(ctx, p2, t, 0.42, w * 0.05, color, color, 26, 0.45);

      // tidal bridge between them when close
      if (close > 0.02) {
        const g = ctx.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, alpha(accent, 0.6 * close));
        g.addColorStop(0.5, alpha(accent, 0.2 * close));
        g.addColorStop(1, alpha(color, 0.5 * close));
        ctx.strokeStyle = g;
        ctx.lineWidth = w * 0.05;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      glow(ctx, x1, y1, w * (0.15 + 0.04 * close), accent, 0.5 + 0.3 * close);
      glow(ctx, x2, y2, w * 0.1, color, 0.18 + 0.2 * close);
      // draw the lower one first so overlaps read as depth
      const one = () => sphere(ctx, x1, y1, w * 0.08, accent);
      const two = () => sphere(ctx, x2, y2, w * 0.06, mix(color, accent, 0.2));
      if (y1 < y2) { one(); two(); } else { two(); one(); }
    },
  },
  'BinaryWaltz',
);

export const binaryWaltzMeta: LoaderMeta = {
  id: 'orbit-binary-waltz',
  name: 'Binary Waltz',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Two glossy spheres waltz round each other, swinging close with a glowing bridge, then apart.',
  tags: ['binary', 'spheres', 'pair', 'glossy', 'dance'],
  component: BinaryWaltz,
};
