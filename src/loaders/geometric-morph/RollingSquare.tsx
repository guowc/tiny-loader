import { createCanvasLoader, alpha, mix, fract, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { win } from './_utils';

const BEAT = 0.85;

/** A rounded square rolls corner over corner along a floor, lifting, landing and squashing each quarter turn. */
export const RollingSquare = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const s = w * 0.34; // side
      const floor = w * 0.74;
      const b = t / BEAT;
      const p = fract(b);
      const e = easeInOutCubic(win(p, 0, 0.72));
      const land = win(p, 0.72, 0.28);
      const squash = Math.sin(Math.PI * land) * (1 - land) * 0.16;
      const th = (Math.PI / 2) * e;
      // camera follows smoothly so the square stays centred; pivot = bottom-right corner
      const camX = s * e;
      const pivotX = w / 2 + s / 2 - camX;
      // floor ticks scroll by s per beat
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1, w * 0.022);
      const grad = ctx.createLinearGradient(w * 0.08, 0, w * 0.92, 0);
      grad.addColorStop(0, alpha(color, 0));
      grad.addColorStop(0.5, alpha(color, 0.45));
      grad.addColorStop(1, alpha(color, 0));
      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, floor);
      ctx.lineTo(w * 0.92, floor);
      ctx.stroke();
      const off = ((-camX % s) + s) % s;
      ctx.fillStyle = grad;
      for (let x = off - s; x < w; x += s) {
        const xx = x + w / 2 - s / 2 + s;
        if (xx < w * 0.1 || xx > w * 0.9) continue;
        ctx.beginPath();
        ctx.arc(xx, floor + w * 0.06, Math.max(0.6, w * 0.012), 0, TAU);
        ctx.fill();
      }
      // contact glow
      const lift = Math.sin(2 * th);
      const gx = w / 2;
      const g = ctx.createRadialGradient(gx, floor, 0, gx, floor, s * 1.1);
      g.addColorStop(0, alpha(accent, 0.45 - 0.2 * lift));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, w);
      // square
      ctx.save();
      ctx.translate(pivotX, floor);
      ctx.scale(1 + squash, 1 - squash);
      ctx.rotate(th);
      ctx.translate(-s, -s); // square occupies [-s,0] relative to pivot before rotation
      const r = s * 0.2;
      ctx.beginPath();
      ctx.roundRect(0, 0, s, s, r);
      const fg = ctx.createLinearGradient(0, 0, s, s);
      fg.addColorStop(0, alpha(accent, 0.55));
      fg.addColorStop(1, alpha(accent, 0.12));
      ctx.fillStyle = fg;
      ctx.fill();
      ctx.lineWidth = Math.max(1, w * 0.028);
      ctx.strokeStyle = color;
      ctx.stroke();
      // a face marker so the roll reads
      ctx.fillStyle = mix(accent, '#ffffff', 0.4, 1);
      ctx.beginPath();
      const ma = (Math.floor(b) % 4) * (Math.PI / 2);
      const mx = -0.2 * s, my = -0.2 * s; // marker offset from centre (top-left)
      ctx.arc(s / 2 + mx * Math.cos(ma) - my * Math.sin(ma), s / 2 + mx * Math.sin(ma) + my * Math.cos(ma), Math.max(0.8, s * 0.09), 0, TAU);
      ctx.fill();
      ctx.restore();
    },
  },
  'RollingSquare',
);

export const rollingSquareMeta: LoaderMeta = {
  id: 'geo-rolling-square',
  name: 'Rolling Square',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A rounded square rolls corner over corner along a floor, squashing softly on every landing.',
  tags: ['square', 'roll', 'pivot', 'squash'],
  component: RollingSquare,
};
