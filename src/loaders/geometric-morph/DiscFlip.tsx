import { createCanvasLoader, fract, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { win } from './_utils';
import { contactShadow, glow, shade, tint } from './_material';

const BEAT = 1.1;
const SEG = 28;

/** A glossy flip-clock disc: its top half drops over in perspective, swapping the whole disc to the other colour. */
export const DiscFlip = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w * 0.48, R = w * 0.32, F = 3.2;
      const b = t / BEAT;
      const k = Math.floor(b);
      const p = fract(b);
      const fall = easeInOutCubic(win(p, 0.1, 0.55));
      const rb = win(p, 0.65, 0.3);
      const bounce = Math.sin(Math.PI * rb) * (1 - rb) * 0.22;
      const a = Math.PI * fall - bounce;
      const cols = [color, accent];
      const cur = cols[k % 2], nxt = cols[(k + 1) % 2];
      // lit body gradient (world space) for a colour, dimmed by `lit`
      const body = (c: string, lit = 1) => {
        const g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        g.addColorStop(0, tint(c, 0.35 * lit));
        g.addColorStop(0.5, shade(c, 0.12 * (1 - lit) + 0.04));
        g.addColorStop(1, shade(c, 0.4 + 0.3 * (1 - lit)));
        return g;
      };
      contactShadow(ctx, cx, w * 0.9, R * 0.85, w * 0.04, 0.32);
      glow(ctx, cx, cy, R * 1.45, accent, 0.18 + 0.15 * Math.sin(Math.PI * fall));
      const gap = Math.max(0.6, w * 0.008);
      const half = (top: boolean) => {
        ctx.beginPath();
        if (top) ctx.arc(cx, cy - gap, R, Math.PI, TAU);
        else ctx.arc(cx, cy + gap, R, 0, Math.PI);
        ctx.closePath();
      };
      half(true);
      ctx.fillStyle = body(nxt);
      ctx.fill();
      half(false);
      ctx.fillStyle = body(cur);
      ctx.fill();
      // inner shadow at the hinge gap, both halves
      const hg = ctx.createLinearGradient(0, cy - R * 0.25, 0, cy + R * 0.25);
      hg.addColorStop(0, 'rgba(0,0,0,0)');
      hg.addColorStop(0.5, 'rgba(0,0,0,0.3)');
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R + gap, 0, TAU);
      ctx.clip();
      ctx.fillStyle = hg;
      ctx.fillRect(cx - R, cy - R * 0.25, 2 * R, R * 0.5);
      ctx.restore();
      // the leaf: top semicircle rotating about the horizontal diameter
      const cs = Math.cos(a), sn = Math.sin(a);
      ctx.beginPath();
      for (let i = 0; i <= SEG; i++) {
        const th = Math.PI + (i / SEG) * Math.PI;
        const lx = Math.cos(th), ly = Math.sin(th);
        const y = ly * cs, z = -ly * sn;
        const s = F / (F + z);
        const X = cx + lx * R * s, Y = cy + (y >= 0 ? gap : -gap) + y * R * s;
        if (i) ctx.lineTo(X, Y);
        else ctx.moveTo(X, Y);
      }
      ctx.closePath();
      const front = a < Math.PI / 2;
      ctx.fillStyle = body(front ? cur : nxt, 0.35 + 0.65 * Math.abs(cs));
      ctx.fill();
      // shading under the moving leaf
      if (sn > 0.02) {
        ctx.save();
        half(front);
        ctx.fillStyle = `rgba(0,0,0,${(0.25 * sn).toFixed(3)})`;
        ctx.fill();
        ctx.restore();
      }
      // gloss: rim light and specular on the whole disc
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R + gap, 0, TAU);
      ctx.clip();
      const sp = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.55, 0, cx - R * 0.4, cy - R * 0.55, R * 0.75);
      sp.addColorStop(0, 'rgba(255,255,255,0.35)');
      sp.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sp;
      ctx.fillRect(cx - R, cy - R - gap, 2 * R, R);
      const rg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      rg.addColorStop(0, 'rgba(255,255,255,0.5)');
      rg.addColorStop(0.5, 'rgba(255,255,255,0)');
      rg.addColorStop(1, 'rgba(0,0,0,0.3)');
      ctx.strokeStyle = rg;
      ctx.lineWidth = w * 0.024;
      ctx.beginPath();
      ctx.arc(cx, cy, R + gap, 0, TAU);
      ctx.stroke();
      ctx.restore();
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
  description: 'A glossy flip-clock disc whose top half drops over in perspective, swapping the disc to the other colour.',
  tags: ['flip', 'disc', 'flip-clock', 'perspective'],
  component: DiscFlip,
};
