import { createCanvasLoader, alpha, mix, clamp, fract, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';

const P = 3.2;

/** A bezier curve reshapes as its two control handles swing in turn, like dragging in a design tool. */
export const PenToolCurve = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const p = fract(t / P);
      // handle 1 swings out and back in the first half, handle 2 in the second (eased, overlapping)
      const sw1 = Math.sin(Math.PI * easeInOutCubic(clamp(p / 0.55)));
      const sw2 = Math.sin(Math.PI * easeInOutCubic(clamp((p - 0.45) / 0.55)));
      const ax = w * 0.17, ay = h * 0.68, bx = w * 0.83, by = h * 0.32;
      const L = w * 0.32;
      const a1 = -1.15 + 1.9 * sw1; // radians from +x
      const a2 = Math.PI - 1.15 + 1.9 * sw2;
      const c1x = ax + Math.cos(a1) * L, c1y = ay + Math.sin(a1) * L;
      const c2x = bx + Math.cos(a2) * L, c2y = by + Math.sin(a2) * L;
      const curve = () => {
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.bezierCurveTo(c1x, c1y, c2x, c2y, bx, by);
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // glow + crisp curve
      curve();
      ctx.strokeStyle = alpha(accent, 0.2);
      ctx.lineWidth = w * 0.085;
      ctx.stroke();
      curve();
      const g = ctx.createLinearGradient(ax, ay, bx, by);
      g.addColorStop(0, color);
      g.addColorStop(1, mix(color, accent, 0.7));
      ctx.strokeStyle = g;
      ctx.lineWidth = Math.max(1.4, w * 0.034);
      ctx.stroke();
      // handles: thin-but-legible arms with round knobs; the active one lights up
      const handle = (x: number, y: number, cx: number, cy: number, act: number) => {
        ctx.strokeStyle = alpha(mix(color, accent, act), 0.45 + 0.4 * act);
        ctx.lineWidth = Math.max(1, w * 0.016);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        if (act > 0.02) {
          const gg = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.12);
          gg.addColorStop(0, alpha(accent, 0.55 * act));
          gg.addColorStop(1, alpha(accent, 0));
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.arc(cx, cy, w * 0.12, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = mix(color, mix(accent, '#ffffff', 0.3), act);
        ctx.beginPath();
        ctx.arc(cx, cy, w * (0.032 + 0.01 * act), 0, TAU);
        ctx.fill();
      };
      const act1 = Math.sin(Math.PI * clamp(p / 0.55)) ** 0.6;
      const act2 = Math.sin(Math.PI * clamp((p - 0.45) / 0.55)) ** 0.6;
      handle(ax, ay, c1x, c1y, act1);
      handle(bx, by, c2x, c2y, act2);
      // square anchors, like a vector editor
      const sq = w * 0.075;
      for (const [x, y] of [[ax, ay], [bx, by]]) {
        ctx.fillStyle = alpha(color, 0.12);
        ctx.fillRect(x - sq / 2, y - sq / 2, sq, sq);
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, w * 0.022);
        ctx.strokeRect(x - sq / 2, y - sq / 2, sq, sq);
      }
    },
  },
  'PenToolCurve',
);

export const penToolCurveMeta: LoaderMeta = {
  id: 'pen-tool-curve',
  name: 'Pen Tool Curve',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A bezier curve reshapes as its control handles swing, like a design tool.',
  tags: ['bezier', 'pen-tool', 'handles', 'vector', 'design'],
  component: PenToolCurve,
};
