import { createCanvasLoader, mix, clamp, smoothstep, easeOutCubic, type LoaderMeta } from '../../lib';
import { backOut, glow, tile } from './_utils';

const C = 2.05; // one passcode entry + confirm
const PRESS = 0.3; // seconds between presses
const CODE = [0, 4, 8, 5]; // cells pressed in order (3×3, row-major)
const CONFIRM = CODE.length * PRESS + 0.12;

/** Depth of a key press for local time `x` since it was struck: quick dip, springy release. */
const dip = (x: number) => {
  if (x < 0) return 0;
  if (x < 0.07) return easeOutCubic(x / 0.07);
  return 1 - backOut(clamp((x - 0.07) / 0.26), 2.4);
};

/** A 3×3 keypad of glossy keys taps out a code, each key sinking and lighting up, then the whole pad flashes to confirm. */
export const GridKeypad = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const step = 23 * u, key = 19 * u, rr = 5.2 * u;
      const q = ((t % C) + C) % C;
      // confirm ripple from centre, and the lit state of pressed keys fades with it
      const ok = (d: number) => {
        const x = q - CONFIRM - d * 0.07;
        return x < 0 ? 0 : Math.sin(Math.PI * clamp(x / 0.36)) ** 2;
      };
      const clear = smoothstep(CONFIRM + 0.25, CONFIRM + 0.65, q);
      const bloom = Math.sin(Math.PI * clamp((q - CONFIRM) / 0.55));
      if (bloom > 0.01) glow(ctx, w / 2, h / 2, 46 * u, accent, 0.28 * bloom);
      for (let k = 0; k < 9; k++) {
        const i = k % 3, j = Math.floor(k / 3);
        const x = w / 2 + (i - 1) * step, y = h / 2 + (j - 1) * step;
        const idx = CODE.indexOf(k);
        const tp = idx < 0 ? Infinity : idx * PRESS;
        const d = dip(q - tp);
        const lit = idx >= 0 && q >= tp ? smoothstep(0, 0.08, q - tp) * (1 - clear) : 0;
        const fl = ok(Math.abs(i - 1) + Math.abs(j - 1));
        const act = Math.max(lit, fl);
        if (act > 0.02) glow(ctx, x, y + d * 1.2 * u, key * 1.15, accent, 0.4 * act * (0.6 + 0.4 * d));
        const s = key * (1 - 0.1 * d + 0.05 * fl);
        tile(ctx, x, y + d * 1.4 * u, s, s, rr, mix(mix(color, '#000000', 0.62), accent, act), {
          a: 1,
          shadow: 1 - 0.8 * d,
          gloss: 0.6 + 0.6 * act,
        });
      }
    },
  },
  'GridKeypad',
);

export const gridKeypadMeta: LoaderMeta = {
  id: 'grid-keypad-press',
  name: 'Keypad Press',
  category: 'grid-matrix',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A 3×3 keypad of glossy keys taps out a code, then the whole pad flashes to confirm.',
  tags: ['keypad', 'keys', 'press', 'passcode', 'tiles'],
  component: GridKeypad,
};
