import { createCanvasLoader, clamp, easeInOutCubic, fract, TAU, type LoaderMeta } from '../../lib';
import { spring } from './_utils';
import { groove, ringArc, shade, tint, turn } from './_material';

const P = 0.8, BASE = 0.2;

/** A glossy quarter arc clicks forward a notch per beat in a detented groove: head springs past, tail snaps after. */
export const RatchetArc = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2, R = w * 0.35, lw = w * 0.115;
      const k = Math.floor(t / P), p = fract(t / P);
      const head = spring(clamp(p / 0.85), 6, 2.2);
      const tail = easeInOutCubic(clamp((p - 0.12) / 0.6));
      const st = (k + tail) * 0.25 - BASE / 2 + 0.25;
      const len = BASE + (head - tail) * 0.25;
      const click = Math.exp(-p * 7);
      groove(ctx, cx, cy, R, lw, color, 0.12);
      // detents: small dimples in the groove between the arc's rest positions
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4 + Math.PI / 4;
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.arc(x, y, lw * 0.17, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.arc(x + lw * 0.05, y + lw * 0.05, lw * 0.12, 0, TAU);
        ctx.fill();
      }
      ringArc(ctx, cx, cy, R, lw, turn(st), turn(st + len), {
        tail: shade(color, 0.3),
        head: tint(accent, 0.55),
        glowA: 0.4 + 0.3 * click,
        glowC: accent,
        headGlow: 0.3 + 0.35 * click,
        spec: 0.5,
      });
    },
  },
  'RatchetArc',
);

export const ratchetArcMeta: LoaderMeta = {
  id: 'ratchet-arc',
  name: 'Ratchet Arc',
  category: 'rings-progress',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy quarter arc clicks a notch per beat round a detented groove, head springing, tail snapping after.',
  tags: ['spinner', 'arc', 'spring', 'step'],
  component: RatchetArc,
};
