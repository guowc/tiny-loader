import { createCanvasLoader, mix, fract, TAU, type LoaderMeta } from '../../lib';
import { glow, springPulse } from './_utils';
import { contact, shade, sphere, tint } from './_material';

const CLOUD = [
  [0, 3, 12],
  [-12, 4, 9],
  [12, 4, 9],
  [-6, -6, 10],
  [7, -7, 10.5],
];
const CX = 57, CY = 41;
const P = 1.8;

/** A glossy thought cloud: little bubbles rise and jiggle in sequence into it, and three jewel dots bounce inside. */
export const ThoughtBubble = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const p = fract(t / P);
      const jig = (d: number) => springPulse(fract(p - d + 1) * 1.0, 5, 2.4);
      glow(ctx, CX * k, CY * k, w * 0.36, accent, 0.3);
      // trailing bubbles
      const bubbles = [
        [27, 80, 3.8, 0.0],
        [37, 67, 6.2, 0.1],
      ];
      contact(ctx, 27 * k, 87.5 * k, 4.5 * k, 1.4 * k, 0.35);
      for (const [x, y, r, d] of bubbles) {
        const s = 1 + 0.22 * jig(d);
        sphere(ctx, x * k, (y - 1.5 * jig(d)) * k, r * s * k, mix(color, accent, 0.25), { spec: 0.6 });
      }
      // cloud: union of circles
      const s = 1 + 0.06 * jig(0.22);
      const cloud = (ox = 0, oy = 0) => {
        ctx.beginPath();
        for (const [x, y, r] of CLOUD) {
          const px = (CX + x * s) * k + ox, py = (CY + y * s) * k + oy;
          ctx.moveTo(px + r * s * k, py);
          ctx.arc(px, py, r * s * k, 0, TAU);
        }
      };
      // drop shadow + lit rim (cloud filled bright, body painted on top slightly offset toward the shadow side)
      ctx.save();
      const dpr = ctx.getTransform().a;
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 5 * k * dpr;
      ctx.shadowOffsetY = 3 * k * dpr;
      ctx.fillStyle = tint(color, 0.75);
      cloud();
      ctx.fill();
      ctx.restore();
      ctx.save();
      cloud();
      ctx.clip();
      const g = ctx.createLinearGradient((CX - 20) * k, (CY - 18) * k, (CX + 14) * k, (CY + 18) * k);
      g.addColorStop(0, tint(color, 0.35));
      g.addColorStop(0.55, mix(color, accent, 0.15));
      g.addColorStop(1, shade(mix(color, accent, 0.45), 0.3));
      ctx.fillStyle = g;
      cloud(0.9 * k, 1.3 * k);
      ctx.fill();
      // specular bloom on the upper-left lobe
      const hx = (CX - 7) * k, hy = (CY - 11) * k;
      const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 10 * k);
      hg.addColorStop(0, 'rgba(255,255,255,0.6)');
      hg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hg;
      ctx.fillRect((CX - 20) * k, (CY - 22) * k, 26 * k, 22 * k);
      ctx.restore();
      // three jewel dots bouncing inside
      for (let i = 0; i < 3; i++) {
        const ph = fract(t / 1.1 - i * 0.16);
        const lift = Math.max(0, Math.sin(ph * TAU)) ** 1.5;
        const x = (CX - 9 + 9 * i) * k, y = (CY + 1 - 4.5 * lift) * k;
        if (lift > 0.05) glow(ctx, x, y, w * 0.07, accent, 0.5 * lift);
        sphere(ctx, x, y, w * (0.031 + 0.006 * lift), mix(accent, '#000000', 0.15 * (1 - lift)), { spec: 0.6 });
      }
    },
  },
  'ThoughtBubble',
);

export const thoughtBubbleMeta: LoaderMeta = {
  id: 'thought-bubble',
  name: 'Thought Bubble',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Little bubbles jiggle up into a glossy thought cloud where three jewel dots bounce.',
  tags: ['thinking', 'bubble', 'cloud', 'dots'],
  component: ThoughtBubble,
};
