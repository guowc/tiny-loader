import { createCanvasLoader, alpha, fract, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { win } from './_utils';

const BEAT = 1.1;
const SEG = 28;

/** A flip-clock disc: its top half drops over in perspective, swapping the whole disc to the other colour. */
export const DiscFlip = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.33, F = 3.2;
      const b = t / BEAT;
      const k = Math.floor(b);
      const p = fract(b);
      // fall with gravity-like ease, tiny rebound at landing
      const fall = easeInOutCubic(win(p, 0.1, 0.55));
      const rb = win(p, 0.65, 0.3);
      const bounce = Math.sin(Math.PI * rb) * (1 - rb) * 0.22;
      const a = Math.PI * fall - bounce; // 0: up, π: down
      const cols = [color, accent];
      const cur = cols[k % 2], nxt = cols[(k + 1) % 2];
      const fillOf = (c: string, shade = 1) => alpha(c, (c === color ? 0.9 : 0.95) * shade);
      // glow
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.45);
      g.addColorStop(0, alpha(accent, 0.3));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, w);
      const gap = Math.max(0.6, w * 0.008);
      const half = (top: boolean, c: string, shade = 1) => {
        ctx.beginPath();
        if (top) ctx.arc(cx, cy - gap, R, Math.PI, TAU);
        else ctx.arc(cx, cy + gap, R, 0, Math.PI);
        ctx.closePath();
        ctx.fillStyle = fillOf(c, shade);
        ctx.fill();
      };
      // static: top shows next colour, bottom shows current colour
      half(true, nxt);
      half(false, cur);
      // leaf: semicircle rotating about the horizontal diameter
      const cs = Math.cos(a), sn = Math.sin(a);
      ctx.beginPath();
      for (let i = 0; i <= SEG; i++) {
        const th = Math.PI + (i / SEG) * Math.PI; // top half in local coords (y<0)
        const lx = Math.cos(th), ly = Math.sin(th);
        const y = ly * cs, z = ly * sn * -1; // rotating toward viewer (z<0 = near)
        const s = F / (F + z);
        const X = cx + lx * R * s, Y = cy + (y >= 0 ? gap : -gap) + y * R * s;
        if (i) ctx.lineTo(X, Y);
        else ctx.moveTo(X, Y);
      }
      ctx.closePath();
      const front = a < Math.PI / 2;
      const shade = 0.55 + 0.45 * Math.abs(cs);
      ctx.fillStyle = fillOf(front ? cur : nxt, shade);
      ctx.fill();
      // darken the half under the moving leaf
      if (sn > 0.02) {
        const under = front ? true : false;
        ctx.beginPath();
        if (under) ctx.arc(cx, cy - gap, R, Math.PI, TAU);
        else ctx.arc(cx, cy + gap, R, 0, Math.PI);
        ctx.closePath();
        ctx.fillStyle = alpha('#000', 0.22 * sn);
        ctx.fill();
      }
      // hinge line
      ctx.strokeStyle = alpha(color, 0.35);
      ctx.lineWidth = Math.max(1, w * 0.012);
      ctx.beginPath();
      ctx.moveTo(cx - R * 1.08, cy);
      ctx.lineTo(cx + R * 1.08, cy);
      ctx.stroke();
    },
  },
  'DiscFlip',
);

export const discFlipMeta: LoaderMeta = {
  id: 'geo-disc-flip',
  name: 'Disc Flip',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A flip-clock disc whose top half drops over in perspective, swapping the disc to the other colour.',
  tags: ['flip', 'disc', 'flip-clock', 'perspective'],
  component: DiscFlip,
};
