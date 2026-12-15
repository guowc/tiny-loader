import { createCanvasLoader, alpha, mix, clamp, fract, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';

const P = 3;
const VALS = [
  [0.22, 0.5, 0.36, 0.68, 0.86],
  [0.3, 0.42, 0.62, 0.5, 0.82],
];
/** Damped spring 0 -> 1 with overshoot. */
const spring = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-7 * x) * Math.cos(13 * x));

/** A line chart draws itself left to right; each vertex dot springs into place as the line reaches it. */
export const ChartLineDraw = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cyc = Math.floor(t / P);
      const p = fract(t / P);
      const v = VALS[cyc % 2];
      const n = v.length;
      const x0 = w * 0.16, x1 = w * 0.84, yb = h * 0.78, yt = h * 0.2;
      const px = (i: number) => x0 + ((x1 - x0) * i) / (n - 1);
      const py = (i: number) => yb - (yb - yt) * v[i];
      const head = easeInOutCubic(clamp(p / 0.5)) * (n - 1);
      const tail = easeInOutCubic(clamp((p - 0.7) / 0.28)) * (n - 1);
      const at = (u: number): [number, number] => {
        const i = Math.min(n - 2, Math.floor(u));
        const f = u - i;
        return [px(i) + (px(i + 1) - px(i)) * f, py(i) + (py(i + 1) - py(i)) * f];
      };
      // baseline
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = alpha(color, 0.14);
      ctx.lineWidth = Math.max(1, w * 0.022);
      ctx.beginPath();
      ctx.moveTo(x0 - w * 0.04, yb + w * 0.06);
      ctx.lineTo(x1 + w * 0.04, yb + w * 0.06);
      ctx.stroke();
      const trace = () => {
        ctx.beginPath();
        const [ax, ay] = at(tail);
        ctx.moveTo(ax, ay);
        for (let i = Math.floor(tail) + 1; i < head; i++) ctx.lineTo(px(i), py(i));
        const [bx, by] = at(head);
        ctx.lineTo(bx, by);
      };
      if (head - tail > 0.001) {
        // area glow under the line
        const [ax] = at(tail), [bx] = at(head);
        const g = ctx.createLinearGradient(0, yt, 0, yb + w * 0.06);
        g.addColorStop(0, alpha(accent, 0.28 * clamp((head - tail) / 1.2)));
        g.addColorStop(1, alpha(accent, 0));
        trace();
        ctx.lineTo(bx, yb + w * 0.06);
        ctx.lineTo(ax, yb + w * 0.06);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
        trace();
        ctx.strokeStyle = alpha(accent, 0.2);
        ctx.lineWidth = w * 0.08;
        ctx.stroke();
        trace();
        ctx.strokeStyle = mix(color, accent, 0.35);
        ctx.lineWidth = Math.max(1.4, w * 0.032);
        ctx.stroke();
      }
      // vertex dots: spring in as the head arrives, ease out as the tail passes
      for (let i = 0; i < n; i++) {
        const tIn = p * P - tFor(i / (n - 1)) * 0.5 * P; // seconds since the head arrived
        const grow = spring(tIn);
        const shrink = 1 - easeInOutCubic(clamp((tail - i + 0.35) / 0.35));
        const sc = Math.max(0, grow * shrink);
        if (sc < 0.01) continue;
        const last = i === n - 1;
        const r = w * (last ? 0.055 : 0.04) * sc;
        if (last) {
          const gg = ctx.createRadialGradient(px(i), py(i), 0, px(i), py(i), w * 0.16 * sc);
          gg.addColorStop(0, alpha(accent, 0.6));
          gg.addColorStop(1, alpha(accent, 0));
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.arc(px(i), py(i), w * 0.16 * sc, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = last ? mix(accent, '#ffffff', 0.3) : color;
        ctx.beginPath();
        ctx.arc(px(i), py(i), Math.max(0.8, r), 0, TAU);
        ctx.fill();
      }
    },
  },
  'ChartLineDraw',
);

/** Inverse of easeInOutCubic: fraction of the draw window at which the head reaches progress y. */
function tFor(y: number) {
  return y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2;
}

export const chartLineDrawMeta: LoaderMeta = {
  id: 'chart-line-draw',
  name: 'Chart Line Draw',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A line chart draws itself while each vertex dot springs into place.',
  tags: ['chart', 'graph', 'data', 'spring', 'draw'],
  component: ChartLineDraw,
};
