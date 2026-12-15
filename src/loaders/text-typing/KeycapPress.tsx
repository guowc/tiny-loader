import { createCanvasLoader, alpha, mix, clamp, lerp, type LoaderMeta } from '../../lib';
import { glow } from './_utils';

const BEAT = 0.26;
// key indices: 0..2 top row, 3 = space bar; a typing rhythm with rests (-1)
const PATTERN = [0, 2, 1, -1, 2, 0, 3, -1, 1, 2, 0, 3, -1, -1];
const CYCLE = PATTERN.length * BEAT;
const PRESS = 0.5;

/** Press depth for time since key-down: quick dip, springy release with a tiny overshoot. */
const depth = (dt: number) => {
  if (dt < 0 || dt > PRESS) return 0;
  if (dt < 0.07) return Math.sin(((dt / 0.07) * Math.PI) / 2);
  const r = (dt - 0.07) / (PRESS - 0.07);
  return (1 - r) * (1 - r) * Math.cos(r * Math.PI * 1.35);
};

/** Three keycaps and a space bar are typed in a human rhythm — each key dips, springs back, and glows from beneath. */
export const KeycapPress = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const tt = ((t % CYCLE) + CYCLE) % CYCLE;
      const press = [0, 0, 0, 0];
      PATTERN.forEach((key, b) => {
        if (key < 0) return;
        for (const off of [0, CYCLE]) {
          const d = depth(tt - b * BEAT + off);
          if (Math.abs(d) > Math.abs(press[key])) press[key] = d;
        }
      });
      const K = 19 * u, G = 5 * u, SKIRT = 4.5 * u, TRAVEL = 3.6 * u;
      const rowW = 3 * K + 2 * G;
      const x0 = (w - rowW) / 2;
      const keys = [
        { x: x0, y: h / 2 - 20 * u, w: K, h: K },
        { x: x0 + K + G, y: h / 2 - 20 * u, w: K, h: K },
        { x: x0 + 2 * (K + G), y: h / 2 - 20 * u, w: K, h: K },
        { x: x0, y: h / 2 + 5 * u, w: rowW, h: 13 * u },
      ];
      keys.forEach((k, i) => {
        const d = clamp(press[i], -0.2, 1);
        const lit = clamp(d);
        const dy = d * TRAVEL;
        const rr = 4.5 * u;
        glow(ctx, k.x + k.w / 2, k.y + k.h / 2 + SKIRT, Math.max(k.w, k.h) * 0.85, accent, 0.5 * lit);
        // skirt (side of the key), shrinks as the cap goes down
        ctx.fillStyle = mix(color, accent, lit * 0.6, 0.2 + 0.15 * lit);
        ctx.beginPath();
        ctx.roundRect(k.x, k.y + dy, k.w, k.h + SKIRT - dy, rr);
        ctx.fill();
        // cap
        ctx.fillStyle = mix(color, accent, lit * 0.85, lerp(0.5, 0.95, lit));
        ctx.beginPath();
        ctx.roundRect(k.x, k.y + dy, k.w, k.h, rr);
        ctx.fill();
        // highlight dish
        ctx.fillStyle = alpha('#ffffff', 0.1 + 0.12 * lit);
        ctx.beginPath();
        ctx.roundRect(k.x + 2.5 * u, k.y + dy + 2 * u, k.w - 5 * u, k.h * 0.38, rr * 0.7);
        ctx.fill();
      });
    },
  },
  'KeycapPress',
);

export const keycapPressMeta: LoaderMeta = {
  id: 'keycap-press',
  name: 'Keycap Press',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three keycaps and a space bar are typed in a human rhythm, each dipping and glowing from beneath.',
  tags: ['keyboard', 'keys', 'typing', 'rhythm', 'spring'],
  component: KeycapPress,
};
