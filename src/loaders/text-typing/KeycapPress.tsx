import { createCanvasLoader, mix, clamp, lerp, type LoaderMeta } from '../../lib';
import { glow } from './_utils';
import { contact, groove, shade, slab } from './_material';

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
      // deck plate the keys sit in
      groove(ctx, x0 - 4 * u, keys[0].y - 4 * u, rowW + 8 * u, keys[3].y + keys[3].h + SKIRT - keys[0].y + 8 * u, 8 * u, color, 0.07);
      keys.forEach((k, i) => {
        const d = clamp(press[i], -0.2, 1);
        const lit = clamp(d);
        const dy = d * TRAVEL;
        const rr = 4.5 * u;
        // contact shadow, tighter as the key goes down
        contact(ctx, k.x + k.w / 2, k.y + k.h + SKIRT + 0.5 * u, k.w * (0.55 - 0.05 * lit), 2.6 * u, 0.45 - 0.15 * lit);
        glow(ctx, k.x + k.w / 2, k.y + k.h / 2 + SKIRT, Math.max(k.w, k.h) * 0.85, accent, 0.5 * lit);
        // skirt (side of the key), shrinks as the cap goes down
        const sk = ctx.createLinearGradient(0, k.y + dy + k.h * 0.5, 0, k.y + k.h + SKIRT);
        sk.addColorStop(0, mix(shade(color, 0.45), accent, lit * 0.6, 0.55 + 0.2 * lit));
        sk.addColorStop(1, mix(shade(color, 0.65), shade(accent, 0.3), lit * 0.6, 0.55 + 0.2 * lit));
        ctx.fillStyle = sk;
        ctx.beginPath();
        ctx.roundRect(k.x, k.y + dy, k.w, k.h + SKIRT - dy, rr);
        ctx.fill();
        // cap: glossy slab, tinting toward the accent while pressed
        slab(ctx, k.x, k.y + dy, k.w, k.h, rr, mix(shade(color, 0.12), accent, lit * 0.85), {
          a: lerp(0.78, 1, lit),
          spec: 0.2 + 0.1 * lit,
          light: 0.3,
          dark: 0.25,
        });
        // concave dish: subtle darker centre band
        const dg = ctx.createLinearGradient(0, k.y + dy + 2 * u, 0, k.y + dy + k.h - 2 * u);
        dg.addColorStop(0, 'rgba(0,0,0,0.12)');
        dg.addColorStop(0.5, 'rgba(0,0,0,0)');
        dg.addColorStop(1, 'rgba(255,255,255,0.1)');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.roundRect(k.x + 2.5 * u, k.y + dy + 2 * u, k.w - 5 * u, k.h - 4 * u, rr * 0.7);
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
