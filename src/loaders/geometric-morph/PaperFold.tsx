import { createCanvasLoader, alpha, mix, TAU, fract, easeInOutCubic, type LoaderMeta } from '../../lib';
import { win } from './_utils';

const PERIOD = 3.2;

/** A paper diamond folds in half along one diagonal, flashing its accent back, unfolds, then folds the other way. */
export const PaperFold = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.34, F = 4;
      const p = fract(t / PERIOD);
      const half = p < 0.5 ? 0 : 1; // 0: vertical axis, 1: horizontal axis
      const q = (p % 0.5) / 0.5;
      const fold = easeInOutCubic(win(q, 0.08, 0.36));
      const unfold = easeInOutCubic(win(q, 0.6, 0.34));
      // a little settle at landing
      const settle = Math.sin(Math.PI * win(q, 0.44, 0.14)) * 0.08;
      const a = Math.PI * (fold - unfold) - settle * (fold > 0.99 && unfold < 0.01 ? 1 : 0);
      const tilt = 0.18 * Math.sin(Math.PI * (fold - unfold));
      // world diamond vertices
      const proj = (x: number, y: number, z: number): [number, number] => {
        const s = F / (F + z);
        return [cx + x * R * s, cy + y * R * s];
      };
      const rotFlap = (x: number, y: number): [number, number, number] => {
        // rotate the flap point about the fold axis
        if (half === 0) return [x * Math.cos(a), y, -x * Math.sin(a)];
        return [x, y * Math.cos(a), -y * Math.sin(a)];
      };
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt * (half ? -1 : 1));
      ctx.translate(-cx, cy * 0 - cy);
      // soft glow
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
      g.addColorStop(0, alpha(accent, 0.28 + 0.2 * Math.sin(Math.PI * (fold - unfold))));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, w);
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1, w * 0.024);
      // static half
      const st: [number, number][] = half === 0 ? [[0, -1], [-1, 0], [0, 1]] : [[-1, 0], [0, -1], [1, 0]];
      const fl: [number, number][] = half === 0 ? [[0, -1], [1, 0], [0, 1]] : [[-1, 0], [0, 1], [1, 0]];
      const poly = (pts: [number, number][]) => {
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
      };
      const sp = st.map(([x, y]) => proj(x, y, 0));
      poly(sp);
      ctx.fillStyle = alpha(color, 0.16);
      ctx.fill();
      ctx.strokeStyle = alpha(color, 0.9);
      ctx.stroke();
      // flap
      const fp = fl.map(([x, y]) => {
        const [X, Y, Z] = rotFlap(x, y);
        return proj(X, Y, Z);
      });
      const facing = Math.cos(a); // >0 front, <0 back (accent side)
      const lift = Math.sin(a);
      // shadow cast onto the static half while the flap is up
      if (lift > 0.02 && facing < 0.6) {
        poly(sp);
        ctx.fillStyle = alpha('#000', 0.18 * lift);
        ctx.fill();
      }
      poly(fp);
      if (facing >= 0) ctx.fillStyle = alpha(color, 0.16 + 0.25 * lift);
      else ctx.fillStyle = mix(accent, color, 0.15 * (1 + facing), 0.55 + 0.35 * -facing);
      ctx.fill();
      ctx.strokeStyle = facing >= 0 ? alpha(color, 0.9) : mix(accent, '#ffffff', 0.25, 1);
      ctx.stroke();
      // the crease
      const [a0, a1] = half === 0 ? [proj(0, -1, 0), proj(0, 1, 0)] : [proj(-1, 0, 0), proj(1, 0, 0)];
      ctx.strokeStyle = alpha(accent, 0.25 + 0.6 * lift);
      ctx.lineWidth = Math.max(1, w * 0.02);
      ctx.beginPath();
      ctx.moveTo(a0[0], a0[1]);
      ctx.lineTo(a1[0], a1[1]);
      ctx.stroke();
      // tip highlight
      const tip = fp[1];
      ctx.fillStyle = alpha(accent, 0.9 * lift + 0.1);
      ctx.beginPath();
      ctx.arc(tip[0], tip[1], Math.max(0.8, w * 0.025), 0, TAU);
      ctx.fill();
      ctx.restore();
    },
  },
  'PaperFold',
);

export const paperFoldMeta: LoaderMeta = {
  id: 'geo-paper-fold',
  name: 'Paper Fold',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A paper diamond folds in half in perspective, flashing its accent back, then folds the other way.',
  tags: ['fold', 'origami', 'paper', 'perspective'],
  component: PaperFold,
};
