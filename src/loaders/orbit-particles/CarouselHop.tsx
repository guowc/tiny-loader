import { createCanvasLoader, alpha, mix, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { glow, shadow, sphere } from './_utils';

const SLOTS = 8;
const B = 0.36; // one hop per beat

/** Seven glossy beads sit in eight recessed seats; each beat the bead behind the gap leaps over the rim into it. */
export const CarouselHop = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.3;
      const k = Math.floor(t / B);
      const f = t / B - k;
      const gap = (((-k) % SLOTS) + SLOTS) % SLOTS; // slot being filled this beat
      const from = (gap + SLOTS - 1) % SLOTS;
      const slotA = (i: number) => (i / SLOTS) * TAU - Math.PI / 2;
      const r0 = w * 0.052;

      // recessed seats (solid wells, darker top edge, lit lower lip)
      for (let i = 0; i < SLOTS; i++) {
        const x = cx + Math.cos(slotA(i)) * R, y = cy + Math.sin(slotA(i)) * R;
        const g = ctx.createLinearGradient(x, y - r0, x, y + r0);
        g.addColorStop(0, 'rgba(0,0,0,0.35)');
        g.addColorStop(0.6, alpha(color, 0.08));
        g.addColorStop(1, alpha(color, 0.2));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r0 * 1.12, 0, TAU);
        ctx.fill();
      }

      const e = easeInOutCubic(f);
      for (let i = 0; i < SLOTS; i++) {
        if (i === gap || i === from) continue;
        // the bead that just landed keeps a fading accent tint
        const age = (((i - gap - 1 + SLOTS) % SLOTS) + f) / SLOTS; // 0 = just landed
        const warm = Math.pow(Math.max(0, 1 - age * 2.2), 2);
        const x = cx + Math.cos(slotA(i)) * R, y = cy + Math.sin(slotA(i)) * R;
        sphere(ctx, x, y, r0 * (0.86 + 0.14 * warm), mix(color, accent, warm), { a: 0.7 + 0.3 * warm });
      }

      // the hopper: eased arc outward over the rim, squash on take-off and landing
      const a = slotA(from) + (TAU / SLOTS) * e;
      const lift = Math.sin(Math.PI * e);
      const rr = R + w * 0.13 * lift;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      const sxp = cx + Math.cos(a) * R, syp = cy + Math.sin(a) * R;
      shadow(ctx, sxp + r0 * 0.2, syp + r0 * 0.4, r0 * (1.2 - 0.3 * lift), r0 * (0.8 - 0.2 * lift), 0.4 - 0.2 * lift);
      const squash = Math.max(0, 1 - Math.min(f, 1 - f) * 7);
      glow(ctx, x, y, w * 0.14, accent, 0.35 + 0.3 * lift);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(1 - 0.18 * squash + 0.1 * lift, 1 + 0.14 * squash);
      ctx.rotate(-a);
      sphere(ctx, 0, 0, r0 * 1.15, accent);
      ctx.restore();
    },
  },
  'CarouselHop',
);

export const carouselHopMeta: LoaderMeta = {
  id: 'orbit-carousel-hop',
  name: 'Carousel Hop',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Seven glossy beads share eight recessed seats; each beat the bead behind the gap leaps over into it.',
  tags: ['ring', 'beads', 'hop', 'rhythm', 'carousel'],
  component: CarouselHop,
};
