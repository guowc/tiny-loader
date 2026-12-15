import { createCanvasLoader, mix, fract, TAU, type LoaderMeta } from '../../lib';
import { dot, glow, springPulse } from './_utils';

const CLOUD = [
  [0, 3, 12],
  [-12, 4, 9],
  [12, 4, 9],
  [-6, -6, 10],
  [7, -7, 10.5],
];
const CX = 57, CY = 41;
const P = 1.8;

/** A thought bubble: little bubbles rise and jiggle in sequence into a cloud where three dots bounce. */
export const ThoughtBubble = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const p = fract(t / P);
      const jig = (d: number) => springPulse(fract(p - d + 1) * 1.0, 5, 2.4);
      // cloud glow
      glow(ctx, CX * k, CY * k, w * 0.36, accent, 0.32);
      // trailing bubbles
      const bubbles = [
        [27, 80, 3.6, 0.0],
        [37, 67, 6, 0.1],
      ];
      for (const [x, y, r, d] of bubbles) {
        const s = 1 + 0.22 * jig(d);
        dot(ctx, x * k, (y - 1.5 * jig(d)) * k, r * s * k, mix(color, accent, 0.2, 0.9));
      }
      // cloud: union of circles, one fill
      const s = 1 + 0.06 * jig(0.22);
      const g = ctx.createLinearGradient(0, (CY - 18) * k, 0, (CY + 16) * k);
      g.addColorStop(0, color);
      g.addColorStop(1, mix(color, accent, 0.35));
      ctx.fillStyle = g;
      ctx.beginPath();
      for (const [x, y, r] of CLOUD) {
        const px = (CX + x * s) * k, py = (CY + y * s) * k;
        ctx.moveTo(px + r * s * k, py);
        ctx.arc(px, py, r * s * k, 0, TAU);
      }
      ctx.fill();
      // three thinking dots bouncing inside
      for (let i = 0; i < 3; i++) {
        const ph = fract(t / 1.1 - i * 0.16);
        const lift = Math.max(0, Math.sin(ph * TAU)) ** 1.5;
        const x = (CX - 9 + 9 * i) * k, y = (CY + 1 - 4.5 * lift) * k;
        dot(ctx, x, y, w * (0.03 + 0.006 * lift), mix(accent, '#000000', 0.15 * (1 - lift), 0.75 + 0.25 * lift));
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
  description: 'Little bubbles jiggle up into a thought cloud where three dots bounce.',
  tags: ['thinking', 'bubble', 'cloud', 'dots'],
  component: ThoughtBubble,
};
