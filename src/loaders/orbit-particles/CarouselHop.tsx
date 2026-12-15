import { createCanvasLoader, alpha, mix, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { disc, glow } from './_utils';

const SLOTS = 8;
const B = 0.36; // one hop per beat

/** Seven dots share eight seats on a ring; each beat the dot behind the gap leaps over the rim into it. */
export const CarouselHop = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.3;
      const k = Math.floor(t / B);
      const f = t / B - k;
      const gap = (((-k) % SLOTS) + SLOTS) % SLOTS; // slot being filled this beat
      const from = (gap + SLOTS - 1) % SLOTS;
      const slotA = (i: number) => (i / SLOTS) * TAU - Math.PI / 2;
      const r0 = w * 0.05;

      for (let i = 0; i < SLOTS; i++) {
        if (i === gap) {
          // empty seat marker
          ctx.strokeStyle = alpha(color, 0.18 * (1 - easeInOutCubic(f)));
          ctx.lineWidth = w * 0.012;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(slotA(i)) * R, cy + Math.sin(slotA(i)) * R, r0 * 0.8, 0, TAU);
          ctx.stroke();
          continue;
        }
        if (i === from) {
          ctx.strokeStyle = alpha(color, 0.18 * easeInOutCubic(f));
          ctx.lineWidth = w * 0.012;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(slotA(i)) * R, cy + Math.sin(slotA(i)) * R, r0 * 0.8, 0, TAU);
          ctx.stroke();
          continue;
        }
        // the dot that just landed keeps a fading accent tint
        const age = (((i - gap - 1 + SLOTS) % SLOTS) + f) / SLOTS; // 0 = just landed
        const warm = Math.pow(Math.max(0, 1 - age * 2.2), 2);
        disc(ctx, cx + Math.cos(slotA(i)) * R, cy + Math.sin(slotA(i)) * R, r0 * (0.85 + 0.15 * warm), mix(color, accent, warm, 0.55 + 0.45 * warm));
      }

      // the hopper: eased arc outward over the rim, squash on take-off and landing
      const e = easeInOutCubic(f);
      const a = slotA(from) + (TAU / SLOTS) * e;
      const lift = Math.sin(Math.PI * e);
      const rr = R + w * 0.13 * lift;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      const squash = Math.max(0, 1 - Math.min(f, 1 - f) * 7);
      glow(ctx, x, y, w * 0.13, accent, 0.35 + 0.3 * lift);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(1 - 0.18 * squash + 0.1 * lift, 1 + 0.14 * squash);
      disc(ctx, 0, 0, r0 * 1.15, mix(accent, '#ffffff', 0.25 + 0.2 * lift));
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
  description: 'Seven dots share eight seats on a ring; each beat the dot behind the gap leaps over into it.',
  tags: ['ring', 'dots', 'hop', 'rhythm', 'carousel'],
  component: CarouselHop,
};
