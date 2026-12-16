import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta, type Vec3 } from '../../lib';
import { ball, glow, proj, shadow, spring } from './_solid';
import { rotXYZ } from './_utils';

const N = 6;
const STEP = 0.75;

/** Six shaded orbs ride a tilted ring that advances one seat per beat with a springy settle; the front orb glows. */
export const CarouselOrbs = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w * 0.5, R = w * 0.34, fov = 3.2;
      const k = Math.floor(t / STEP), f = t / STEP - k;
      const rot = ((k + spring(f, 6, 2.4)) / N) * TAU;
      const tilt = (p: Vec3) => rotXYZ(p, 0.42, 0, 0.12);
      // a solid glass turntable the orbs ride on (not a hairline track)
      const PL = 0.2;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * TAU;
        const [x, y] = proj(tilt([Math.sin(a) * 1.22, PL, -Math.cos(a) * 1.22]), cx, cy, R, fov);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
      const pg = ctx.createLinearGradient(cx - R, cy - R * 0.4, cx + R, cy + R * 0.6);
      pg.addColorStop(0, alpha(mix(color, '#ffffff', 0.5), 0.16));
      pg.addColorStop(0.55, alpha(color, 0.06));
      pg.addColorStop(1, alpha(accent, 0.14));
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.lineWidth = w * 0.018;
      ctx.strokeStyle = alpha(mix(color, '#ffffff', 0.4), 0.14);
      ctx.stroke();
      const orbs = Array.from({ length: N }, (_, i) => {
        const a = (i / N) * TAU + rot;
        const p = tilt([Math.sin(a), 0, -Math.cos(a)]);
        const front = Math.pow(Math.max(0, Math.cos(a)), 6); // 1 at the front seat
        return { p, s: proj(p, cx, cy, R, fov), front };
      }).sort((a, b) => b.p[2] - a.p[2]);
      for (const o of orbs) {
        const depth = (1 - o.p[2]) / 2; // 0 back .. 1 front
        const r = w * 0.085 * o.s[2] * (1 + 0.28 * o.front);
        const sp = proj([o.p[0], o.p[1] + PL, o.p[2]], cx, cy, R, fov);
        shadow(ctx, sp[0], sp[1], r * 1.1, r * 0.32, 0.35 + 0.2 * depth);
        glow(ctx, o.s[0], o.s[1], r * 2.6, accent, 0.55 * o.front);
        ball(ctx, o.s[0], o.s[1] - r * 0.35, r, mix(color, accent, o.front), 0.45 + 0.55 * depth, o.front > 0.3 ? mix(accent, '#ffffff', 0.4) : accent);
      }
    },
  },
  'CarouselOrbs',
);

export const carouselOrbsMeta: LoaderMeta = {
  id: 'carousel-orbs',
  name: 'Carousel Orbs',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Six shaded orbs step around a tilted ring with a springy beat; the front orb lights up.',
  tags: ['orbs', 'carousel', 'ring', 'spring'],
  component: CarouselOrbs,
};
