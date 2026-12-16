import { createCanvasLoader, alpha, clamp, easeInOutCubic, easeInOutQuint, fract, type LoaderMeta } from '../../lib';
import { glow, shade, tint } from './_material';

const P = 1.25, MIN = 0.2;

/** A glossy capsule shuttles along a recessed track: its head leaps ahead and the tail snaps after, like elastic. */
export const ElasticBar = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const X0 = w * 0.11, W = w * 0.78, H = w * 0.13, Y = w / 2 - H / 2;
      const k = Math.floor(t / P), p = fract(t / P);
      const head = easeInOutQuint(clamp(p / 0.78));
      const tail = easeInOutCubic(clamp((p - 0.22) / 0.78));
      let a = tail * (1 - MIN), b = head * (1 - MIN) + MIN;
      let lead = b;
      const back = k % 2 === 1;
      if (back) { [a, b] = [1 - b, 1 - a]; lead = a; }
      const x = X0 + W * a, wd = W * (b - a);
      const stretch = clamp((head - tail) * 2.5);
      // recessed track
      ctx.beginPath();
      ctx.roundRect(X0, Y, W, H, H / 2);
      ctx.fillStyle = alpha(color, 0.1);
      ctx.fill();
      ctx.save();
      ctx.clip();
      const ig = ctx.createLinearGradient(0, Y, 0, Y + H);
      ig.addColorStop(0, 'rgba(0,0,0,0.42)');
      ig.addColorStop(0.45, 'rgba(0,0,0,0)');
      ig.addColorStop(1, 'rgba(255,255,255,0.08)');
      ctx.fillStyle = ig;
      ctx.fillRect(X0, Y, W, H);
      ctx.restore();
      // glow under the bar and at the leading end
      const lx = X0 + W * lead + (back ? H * 0.4 : -H * 0.4);
      glow(ctx, lx, w / 2, H * 1.35, accent, 0.4 + 0.4 * stretch);
      const pad = H * 0.1, bh = H - 2 * pad, by = Y + pad;
      const bx = x + pad, bw = Math.max(bh, wd - 2 * pad);
      const pill = () => {
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, bh / 2);
      };
      ctx.save();
      ctx.filter = `blur(${(H * 0.35).toFixed(2)}px)`;
      ctx.globalAlpha = 0.5;
      pill();
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.restore();
      // body: deeper at the trailing end, bright at the lead
      pill();
      const g = ctx.createLinearGradient(back ? bx + bw : bx, 0, back ? bx : bx + bw, 0);
      g.addColorStop(0, shade(accent, 0.2));
      g.addColorStop(1, tint(accent, 0.45));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.save();
      pill();
      ctx.clip();
      const v = ctx.createLinearGradient(0, by, 0, by + bh);
      v.addColorStop(0, 'rgba(255,255,255,0.28)');
      v.addColorStop(0.5, 'rgba(255,255,255,0)');
      v.addColorStop(1, 'rgba(0,0,0,0.25)');
      ctx.fillStyle = v;
      ctx.fillRect(bx, by, bw, bh);
      // specular strip along the top
      ctx.beginPath();
      ctx.roundRect(bx + bh * 0.35, by + bh * 0.14, Math.max(0, bw - bh * 0.7), bh * 0.24, bh * 0.12);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.filter = `blur(${(bh * 0.06).toFixed(2)}px)`;
      ctx.fill();
      ctx.restore();
    },
  },
  'ElasticBar',
);

export const elasticBarMeta: LoaderMeta = {
  id: 'elastic-bar',
  name: 'Elastic Bar',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy capsule shuttles along a recessed track, its head leaping ahead and its tail snapping after.',
  tags: ['progress', 'bar', 'indeterminate', 'linear', 'capsule'],
  component: ElasticBar,
};
